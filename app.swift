import Cocoa
import WebKit
import Foundation

@main
final class PostRunner: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler, NSWindowDelegate {
    let process = Process()
    let output = Pipe()
    var window: NSWindow!
    var web: WKWebView!
    var frameLog = ""
    var shuttingDown = false
    var url: URL?
    var ready = false
    private static var owner: PostRunner!
    static func main() {
        let app = NSApplication.shared
        owner = PostRunner()
        app.delegate = owner
        app.setActivationPolicy(.regular)
        app.run()
    }
    func menu() {
        let bar=NSMenu()
        let root=NSMenuItem()
        bar.addItem(root)
        let app=NSMenu()
        app.addItem(withTitle:"关于失重钟楼·牵引", action:#selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent:"")
        app.addItem(.separator())
        app.addItem(withTitle:"隐藏失重钟楼·牵引", action:#selector(NSApplication.hide(_:)), keyEquivalent:"h")
        app.addItem(withTitle:"退出失重钟楼·牵引", action:#selector(NSApplication.terminate(_:)), keyEquivalent:"q")
        root.submenu=app
        let view = NSMenuItem()
        bar.addItem(view)
        let m=NSMenu(title:"显示")
        let full=m.addItem(withTitle:"切换全屏幕",action:#selector(fullscreen),keyEquivalent:"f")
        full.keyEquivalentModifierMask=[.control,.command]
        m.addItem(withTitle:"最小化",action:#selector(NSWindow.performMiniaturize(_:)),keyEquivalent:"m")
        m.addItem(withTitle:"关闭",action:#selector(NSWindow.performClose(_:)),keyEquivalent:"w")
        view.submenu=m
        NSApp.mainMenu=bar
    }
    @objc func fullscreen() { window.toggleFullScreen(nil) }
    func applicationDidFinishLaunching(_ notification: Notification) {
        menu()
        let bounds=NSScreen.main?.visibleFrame ?? NSRect(x:0,y:0,width:1400,height:840)
        let w=min(1600,bounds.width * 0.96,(bounds.height-56)*1.64)
        let frame=NSRect(x:0,y:0,width:w,height:w/1.64)
        window=NSWindow(contentRect:frame,styleMask:[.titled,.resizable,.closable,.miniaturizable],backing:.buffered,defer:false)
        window.title="失重钟楼·牵引"
        window.minSize=NSSize(width:890,height:555)
        window.collectionBehavior = [.fullScreenPrimary]
        window.delegate=self
        window.center()
        window.backgroundColor = NSColor(srgbRed:0.045,green:0.075,blue:0.122,alpha:1)
        let config=WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        config.userContentController.add(self,name:"courier")
        web=WKWebView(frame:frame,configuration:config)
        web.autoresizingMask=[.width,.height]
        web.navigationDelegate=self
        web.allowsBackForwardNavigationGestures=false
        web.allowsMagnification=false
        web.underPageBackgroundColor=window.backgroundColor
        window.contentView=web
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(web)
        NSApp.activate(ignoringOtherApps:true)
        let candidates=["/opt/homebrew/bin/node","/usr/local/bin/node","/usr/bin/node"]
        guard let node=candidates.first(where:FileManager.default.isExecutableFile(atPath:)),let base=Bundle.main.resourceURL
        else{return fail("没有找到 Node.js。请安装 Node.js 20 或更新版本后再启动。")}
        process.executableURL=URL(fileURLWithPath:node)
        process.currentDirectoryURL=base.appendingPathComponent("post")
        process.arguments=[base.appendingPathComponent("post/relay.cjs").path,"--native"]
        process.standardOutput=output
        process.standardError=output
        output.fileHandleForReading.readabilityHandler={ [weak self] file in
            let data=file.availableData
            if data.isEmpty{file.readabilityHandler=nil;return}
            let s=String(decoding:data,as:UTF8.self)
            DispatchQueue.main.async {self?.read(s)}
        }
        process.terminationHandler={ [weak self] p in
            DispatchQueue.main.async {
                guard let self, !self.shuttingDown else{return}
                if p.terminationStatus != 0 {self.fail("本地连接服务未能启动。请尝试同目录中的备用启动器。")}
                else {NSApp.terminate(nil)}
            }
        }
        do {try process.run()}catch{fail("启动失败，"+error.localizedDescription)}
    }
    func read(_ string:String) {
        frameLog.append(string)
        guard url==nil,let range=frameLog.range(of:#"http://127\.0\.0\.1:[0-9]+/"#,options:.regularExpression),let local=URL(string:String(frameLog[range])) else{return}
        url=local
        web.load(URLRequest(url:local,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:15))
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        let a=action.request.url
        decisionHandler(a?.host=="127.0.0.1" && a?.port==url?.port ? .allow : .cancel)
    }
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) {
        ready=true
        #if POST_QA
        DispatchQueue.main.asyncAfter(deadline:.now()+9.5){self.sample()}
        #endif
    }
    #if POST_QA
    func sample() {
        web.evaluateJavaScript("(()=>{const l=document.querySelector('.lobby'),c=l&&getComputedStyle(l),r=l?.getBoundingClientRect();return JSON.stringify({app:!!window.__app,mode:window.__app?.mode,qr:document.querySelectorAll('.qr svg').length,loader:!!document.querySelector('#loader'),visible:document.visibilityState,opacity:c?.opacity,translate:c?.translate,box:r&&[r.x,r.y,r.width,r.height],anims:document.getAnimations().map(a=>[a.animationName,a.playState,a.currentTime]).slice(0,8),size:[innerWidth,innerHeight,devicePixelRatio],fps:window.__app?.fps,render:window.__app?.renderer.info.render})})()"){ value, error in
            print("WK check",value ?? "nil",error?.localizedDescription ?? "")
            let config=WKSnapshotConfiguration()
            self.web.takeSnapshot(with:config){ image,err in
                if let tiff=image?.tiffRepresentation,let rep=NSBitmapImageRep(data:tiff),let png=rep.representation(using:.png,properties:[:]),let path=ProcessInfo.processInfo.environment["POST_QA_PATH"]{
                    try? png.write(to:URL(fileURLWithPath:path))
                }
                NSApp.terminate(nil)
            }
        }
    }
    #endif
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView) {
        if !shuttingDown{webView.reload()}
    }
    func userContentController(_ userContentController:WKUserContentController,didReceive message:WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.host=="127.0.0.1" else{return}
        if message.body as? String=="full"{fullscreen();return}
        if let card=message.body as? [String:String],let raw=card["photo"],let png=Data(base64Encoded:raw){
            let panel=NSSavePanel()
            panel.nameFieldStringValue=card["name"] ?? "失重钟楼·牵引-合影.png"
            panel.directoryURL=FileManager.default.urls(for:.picturesDirectory,in:.userDomainMask).first
            panel.beginSheetModal(for:window){ result in
                guard result == .OK,let target=panel.url else{return}
                do{try png.write(to:target)}catch{
                    let a=NSAlert();a.messageText="照片没有保存成功";a.informativeText=error.localizedDescription;a.runModal()
                }
            }
        }
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{return true}
    func applicationWillTerminate(_ notification: Notification) {
        shuttingDown=true
        if process.isRunning{process.terminate()}
        output.fileHandleForReading.readabilityHandler=nil
    }
    func fail(_ detail:String){
        shuttingDown=true
        let a=NSAlert();a.messageText="暂时无法打开失重钟楼·牵引";a.informativeText=detail;a.addButton(withTitle:"关闭");a.runModal();NSApp.terminate(nil)
    }
}

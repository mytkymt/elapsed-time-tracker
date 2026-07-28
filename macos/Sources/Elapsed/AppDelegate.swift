import AppKit
import WebKit

/// Menu bar companion for the elapsed-time tracker web app.
/// Shows the most relevant elapsed time in the status bar at all times;
/// clicking opens the full web UI in a popover.
final class AppDelegate: NSObject, NSApplicationDelegate, NSPopoverDelegate {
    static let appURL = URL(string: "https://elapsed-time-tracker-eight.vercel.app/")!

    private var statusItem: NSStatusItem!
    private let popover = NSPopover()
    private let webViewController = WebViewController()
    private var timer: Timer?

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Load the web view immediately (not on first popover open) so the
        // status title can be computed in the background from launch
        webViewController.preloadView()
        popover.contentViewController = webViewController
        popover.contentSize = NSSize(width: 400, height: 720)
        popover.behavior = .transient
        popover.delegate = self

        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        if let button = statusItem.button {
            button.title = "⏱"
            button.toolTip = "Elapsed time tracker"
            button.target = self
            button.action = #selector(handleClick(_:))
            button.sendAction(on: [.leftMouseUp, .rightMouseUp])
        }

        // The web page needs a moment to load before the first status read
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) { [weak self] in
            self?.refreshTitle()
        }
        timer = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { [weak self] _ in
            self?.refreshTitle()
        }
    }

    @objc private func handleClick(_ sender: NSStatusBarButton) {
        if NSApp.currentEvent?.type == .rightMouseUp {
            showMenu()
        } else {
            togglePopover()
        }
    }

    private func togglePopover() {
        if popover.isShown {
            popover.performClose(nil)
        } else if let button = statusItem.button {
            popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
            popover.contentViewController?.view.window?.makeKey()
            NSApp.activate(ignoringOtherApps: true)
        }
    }

    func popoverDidClose(_ notification: Notification) {
        // The user likely just recorded something — update immediately
        refreshTitle()
    }

    private func showMenu() {
        let menu = NSMenu()
        menu.addItem(withTitle: "Refresh", action: #selector(refreshNow), keyEquivalent: "r")
        menu.addItem(withTitle: "Open in Browser", action: #selector(openInBrowser), keyEquivalent: "o")
        menu.addItem(.separator())
        menu.addItem(withTitle: "Quit Elapsed", action: #selector(quit), keyEquivalent: "q")
        for item in menu.items { item.target = self }
        // Temporarily attach the menu so it shows at the status item, then detach
        statusItem.menu = menu
        statusItem.button?.performClick(nil)
        statusItem.menu = nil
    }

    @objc private func refreshNow() {
        webViewController.reload()
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            self?.refreshTitle()
        }
    }

    @objc private func openInBrowser() {
        NSWorkspace.shared.open(Self.appURL)
    }

    @objc private func quit() {
        NSApp.terminate(nil)
    }

    private func refreshTitle() {
        webViewController.evaluateStatusTitle { [weak self] title in
            guard let self, let button = self.statusItem.button else { return }
            if let title, !title.isEmpty {
                button.title = title
            } else {
                button.title = "⏱"
            }
        }
    }
}

import AppKit
import WebKit

/// Hosts the tracker web app in a persistent WKWebView.
/// The web view (and its localStorage) stays alive while the app runs,
/// so the status title can be computed from it at any time.
final class WebViewController: NSViewController {
    private var webView: WKWebView?

    /// Force the view (and the web page) to load without showing the popover
    func preloadView() {
        _ = view
    }

    /// Computes a compact English status like "💻 3h41m" from the web app's
    /// localStorage. Mirrors the web app's tab-title logic: an item over its
    /// threshold wins, otherwise the first item in sort order.
    private static let statusScript = """
    (function () {
      try {
        var s = JSON.parse(localStorage.getItem("elapsed-tracker:v1") || "null");
        if (!s || !s.activities || !s.records) return "";
        var acts = s.activities.slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });
        var withLast = [];
        for (var i = 0; i < acts.length; i++) {
          var a = acts[i], last = null;
          for (var j = 0; j < s.records.length; j++) {
            var r = s.records[j];
            if (r.activityId === a.id && (!last || r.recordedAt > last.recordedAt)) last = r;
          }
          if (last) withLast.push({ a: a, t: new Date(last.recordedAt).getTime() });
        }
        if (!withLast.length) return "";
        var now = Date.now();
        var pick = null;
        for (var k = 0; k < withLast.length; k++) {
          var x = withLast[k];
          if (x.a.thresholdMinutes != null && now - x.t >= x.a.thresholdMinutes * 60000) { pick = x; break; }
        }
        if (!pick) pick = withLast[0];
        var ms = Math.max(0, now - pick.t);
        var m = Math.floor(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
        var txt = d > 0 ? d + "d" + (h % 24) + "h"
                : h > 0 ? h + "h" + ("0" + (m % 60)).slice(-2) + "m"
                : m + "m";
        return (pick.a.icon || "") + " " + txt;
      } catch (e) {
        return "";
      }
    })();
    """

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default() // persist localStorage across launches
        let webView = WKWebView(frame: NSRect(x: 0, y: 0, width: 400, height: 720), configuration: config)
        webView.load(URLRequest(url: AppDelegate.appURL))
        self.webView = webView
        view = webView
    }

    func reload() {
        webView?.reload()
    }

    func evaluateStatusTitle(completion: @escaping (String?) -> Void) {
        guard let webView else {
            completion(nil)
            return
        }
        webView.evaluateJavaScript(Self.statusScript) { result, _ in
            completion(result as? String)
        }
    }
}

package nl.tvcboskai.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Toont de webapp. Nieuwe versies van de website zijn dus meteen ook hier te zien. */
public class MainActivity extends Activity {
    private static final int KIES = 1;
    private WebView web;
    private ValueCallback<Uri[]> keuze;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1A1A1A);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        final String eigen = Uri.parse(BuildConfig.APP_URL).getHost();
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (eigen != null && eigen.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* geen app voor deze link */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(BuildConfig.APP_URL, "<body style='background:#1a1a1a;color:#f6ecd4;font:18px sans-serif;padding:32px'><h2>Geen verbinding</h2><p>Zet internet aan en probeer het opnieuw.</p><a style='color:#f0bf62' href='" + BuildConfig.APP_URL + "'>Opnieuw proberen</a>", "text/html", "utf-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (keuze != null) keuze.onReceiveValue(null);
                keuze = cb;
                try { startActivityForResult(p.createIntent(), KIES); return true; }
                catch (ActivityNotFoundException e) { keuze = null; return false; }
            }
        });
        if (b == null) web.loadUrl(BuildConfig.APP_URL); else web.restoreState(b);
    }
    @Override protected void onActivityResult(int code, int res, Intent d) {
        super.onActivityResult(code, res, d);
        if (code == KIES && keuze != null) { keuze.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, d)); keuze = null; }
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}

package dev.volttrail.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.IOException;

public class MainActivity extends Activity {
    private WebView web;
    private Phone phone;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff103936);
        web = new WebView(this);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setJavaScriptEnabled(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
                String path = request.getUrl().getPath();
                if ("volttrail.invalid".equals(request.getUrl().getHost()) && path != null &&
                    path.matches("/[a-z]+[.](html|css|js|svg)")) {
                    String mime = path.endsWith(".js") ? "application/javascript" :
                        path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".css") ? "text/css" : "text/html";
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(path.substring(1)));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void update(int battery, int range) {
                if (battery < 0 || battery > 100 || range < 0 || range > 1000) return;
                getSharedPreferences("meter", 0).edit().putString("value", battery + "%   •   ~" + range + " km").apply();
                Meter.refresh(MainActivity.this);
            }
        }, "Meter");
        phone = new Phone(this, web);
        web.addJavascriptInterface(phone, "Phone");
        setContentView(web);
        web.loadUrl("https://volttrail.invalid/index.html");
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("back()", result -> { if (!"true".equals(result)) finish(); });
    }
    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}

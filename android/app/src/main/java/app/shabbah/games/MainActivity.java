package app.shabbah.games;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;

/* تطبيق شبّة: يعرض الموقع داخل WebView (فيتحدّث مع كل تحديث للموقع، ويشتغل بدون نت بعد أول فتحة)،
   ويضيف اللي ما يقدر عليه WebView لحاله: المشاركة، رفع الصور، زر الرجوع، وإبقاء الشاشة شغّالة. */
public class MainActivity extends Activity {
    static final String HOME = "https://raghad7arbi.github.io/Raghad-Al-harbi/";
    private static final String OFFLINE = "file:///android_asset/offline.html";
    private static final int PICK_FILES = 1;

    private WebView web;
    private View root;
    private ValueCallback<Uri[]> fileCallback;
    private String bridge = "";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        bridge = readAsset("bridge.js");

        web = new WebView(this);
        FrameLayout frame = new FrameLayout(this);
        root = frame;
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        /* نترك مكان لشريط الحالة وأزرار النظام ولوحة المفاتيح */
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @SuppressWarnings("deprecation")
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
                return in.consumeSystemWindowInsets();
            }
        });
        setContentView(frame);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setBackgroundColor(getResources().getColor(R.color.background));
        web.addJavascriptInterface(new Bridge(), "ShabbahAndroid");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (isOurs(url) || url.startsWith(OFFLINE)) return false;
                open(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (isOurs(url)) view.evaluateJavascript(bridge, null);
                keepAwake(url);
            }

            @Override
            public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) {
                keepAwake(url);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) view.loadUrl(OFFLINE);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("image/*");
                pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try {
                    startActivityForResult(Intent.createChooser(pick, getString(R.string.pick_photos)), PICK_FILES);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        if (state == null || web.restoreState(state) == null) web.loadUrl(startUrl(getIntent()));
    }

    private static boolean isOurs(String url) {
        return url.startsWith(HOME) || (url + "/").equals(HOME);
    }

    private static String startUrl(Intent intent) {
        Uri data = intent == null ? null : intent.getData();
        return data != null && isOurs(data.toString()) ? data.toString() : HOME;
    }

    /* الشاشة تبقى شغّالة طول ما فيه لعبة مفتوحة */
    private void keepAwake(String url) {
        int hash = url == null ? -1 : url.indexOf('#');
        if (hash >= 0 && hash < url.length() - 1) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void open(Intent intent) {
        try { startActivity(intent); } catch (ActivityNotFoundException e) { /* ما فيه تطبيق يفتحه */ }
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (IOException e) {
            return "";
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.getData() != null) web.loadUrl(startUrl(intent));
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request != PICK_FILES || fileCallback == null) return;
        Uri[] uris = null;
        if (result == RESULT_OK && data != null) {
            ClipData clip = data.getClipData();
            if (clip != null) {
                uris = new Uri[clip.getItemCount()];
                for (int i = 0; i < uris.length; i++) uris[i] = clip.getItemAt(i).getUri();
            } else if (data.getData() != null) {
                uris = new Uri[] { data.getData() };
            }
        }
        fileCallback.onReceiveValue(uris);
        fileCallback = null;
    }

    /* زر الرجوع: يقفل النافذة المفتوحة، ثم يطلع من اللعبة (مع تأكيد الموقع)، ثم من التطبيق */
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__shabbahBack ? window.__shabbahBack() : false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) finish();
            }
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /* الدوال اللي تناديها صفحة الموقع (عن طريق assets/bridge.js) */
    private class Bridge {
        @JavascriptInterface
        public void theme(final boolean dark) {
            runOnUiThread(new Runnable() {
                @SuppressWarnings("deprecation")
                @Override
                public void run() {
                    int color = dark ? 0xFF0F1128 : 0xFFF7EDDC;
                    root.setBackgroundColor(color);
                    getWindow().setStatusBarColor(color);
                    getWindow().setNavigationBarColor(color);
                    int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
                    View decor = getWindow().getDecorView();
                    int flags = decor.getSystemUiVisibility();
                    decor.setSystemUiVisibility(dark ? flags & ~light : flags | light);
                }
            });
        }

        @JavascriptInterface
        public void share(final String title, final String text, final String base64, final String name) {
            final Intent send = new Intent(Intent.ACTION_SEND);
            if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
            if (base64 == null || base64.isEmpty()) {
                send.setType("text/plain");
            } else {
                try {
                    File dir = new File(getCacheDir(), ShareProvider.DIR);
                    if (!dir.isDirectory() && !dir.mkdirs()) return;
                    File file = new File(dir, new File(name).getName());
                    try (FileOutputStream out = new FileOutputStream(file)) {
                        out.write(Base64.decode(base64, Base64.DEFAULT));
                    }
                    Uri uri = new Uri.Builder().scheme("content").authority(getPackageName() + ".share").appendPath(file.getName()).build();
                    send.setType("image/png");
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    send.setClipData(ClipData.newRawUri(title, uri));
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (IOException e) {
                    return;
                }
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    open(Intent.createChooser(send, title));
                }
            });
        }
    }
}

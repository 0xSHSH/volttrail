package dev.volttrail.app;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.location.*;
import android.net.Uri;
import android.os.*;
import android.provider.AlarmClock;
import android.webkit.*;
import android.widget.Toast;

final class Phone implements LocationListener {
    private final Activity activity;
    private final LocationManager manager;
    private final WebView web;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean waiting;
    private final Runnable timeout = () -> {
        stop();
        message("Location timed out. Check GPS and try outdoors.");
    };

    Phone(Activity owner, WebView view) {
        activity = owner;
        web = view;
        manager = owner.getSystemService(LocationManager.class);
    }
    private void message(String text) {
        Toast.makeText(activity, text, Toast.LENGTH_LONG).show();
    }
    private void launch(Intent intent) {
        activity.runOnUiThread(() -> {
            try { activity.startActivity(intent); }
            catch (ActivityNotFoundException | SecurityException ex) {
                message("Install a compatible Maps or Clock app first.");
            }
        });
    }
    @JavascriptInterface public void timer(int minutes) {
        if (minutes < 1 || minutes > 1440) return;
        launch(new Intent(AlarmClock.ACTION_SET_TIMER)
            .putExtra(AlarmClock.EXTRA_LENGTH, minutes * 60)
            .putExtra(AlarmClock.EXTRA_MESSAGE, "VoltTrail · Check scooter charge")
            .putExtra(AlarmClock.EXTRA_SKIP_UI, false));
    }
    @JavascriptInterface public void chargers() {
        launch(new Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=" + Uri.encode("electric scooter charging station"))));
    }
    @JavascriptInterface public void navigate(double lat, double lon) {
        if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return;
        String point = lat + "," + lon;
        launch(new Intent(Intent.ACTION_VIEW, Uri.parse("geo:" + point + "?q=" + Uri.encode(point + "(Parked scooter)"))));
    }
    @JavascriptInterface public void park() {
        activity.runOnUiThread(() -> {
            if (activity.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                activity.requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, 17);
            } else locate();
        });
    }
    void locate() {
        stop();
        try {
            if (manager != null) {
                for (String provider : manager.getProviders(true)) {
                    if (provider.equals(LocationManager.NETWORK_PROVIDER) ||
                        (provider.equals(LocationManager.GPS_PROVIDER) &&
                         activity.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED)) {
                        manager.requestLocationUpdates(provider, 0, 0f, this);
                        waiting = true;
                    }
                }
            }
            if (!waiting) { message("Enable location and grant precise access for GPS."); return; }
            handler.postDelayed(timeout, 30000);
            message("Finding this phone’s location…");
        } catch (RuntimeException ex) { stop(); message("Location unavailable."); }
    }
    void stop() {
        handler.removeCallbacks(timeout);
        if (waiting) manager.removeUpdates(this);
        waiting = false;
    }
    @Override public void onLocationChanged(Location fix) {
        if (!waiting || SystemClock.elapsedRealtimeNanos() - fix.getElapsedRealtimeNanos() > 30000000000L) return;
        stop();
        web.evaluateJavascript("offerPin(" + fix.getLatitude() + "," + fix.getLongitude() + "," +
            Math.round(fix.getAccuracy()) + ")", null);
    }
    @Override public void onProviderEnabled(String provider) {}
    @Override public void onProviderDisabled(String provider) {}
    @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
}

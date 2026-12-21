package dev.volttrail.app;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;

public class Meter extends AppWidgetProvider {
    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        new Meter().onUpdate(context, manager, manager.getAppWidgetIds(new ComponentName(context, Meter.class)));
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.meter);
        view.setTextViewText(R.id.meter, "VoltTrail · Manual\n" +
            context.getSharedPreferences("meter", 0).getString("value", "Open to set battery"));
        view.setOnClickPendingIntent(R.id.meter, PendingIntent.getActivity(context, 0,
            new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(ids, view);
    }
}

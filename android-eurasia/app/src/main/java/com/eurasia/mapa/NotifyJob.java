package com.eurasia.mapa;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

/**
 * Runs about every 15 minutes, even with the app closed: reads the newest
 * OPCE timeline (onu/log) and national news (onu/feed) from the database and
 * shows a phone notification for everything that is new.
 */
public class NotifyJob extends JobService {
    static final String DB = "https://eurasia-mapa-default-rtdb.firebaseio.com/onu/";
    static final String CHANNEL = "noticias";
    static final int JOB_ID = 7311;

    static final String[][] NAMES = {
        {"altamar", "Altamar"}, {"solarius", "Solarius"}, {"asteria", "Astéria"}, {"zelkovia", "Zelkovia"}, {"cont", "Eurásia"}
    };

    public static void schedule(Context ctx) {
        JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == JOB_ID) return;
        JobInfo info = new JobInfo.Builder(JOB_ID, new ComponentName(ctx, NotifyJob.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPeriodic(15 * 60 * 1000L)
            .setPersisted(true)
            .build();
        js.schedule(info);
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        new Thread(new Runnable() {
            public void run() {
                try { check(getApplicationContext()); } catch (Exception ignored) {}
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) { return true; }

    static String get(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(20000);
        BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
        StringBuilder b = new StringBuilder(); String l;
        while ((l = r.readLine()) != null) b.append(l);
        r.close(); c.disconnect();
        return b.toString();
    }

    static String country(String c) {
        for (String[] n : NAMES) if (n[0].equals(c)) return n[1];
        return "Eurásia";
    }

    static class Item { String key, title, text; }

    static List<Item> fresh(SharedPreferences p, String sec, String me) throws Exception {
        String body = get(DB + sec + ".json?orderBy=%22%24key%22&limitToLast=20");
        List<Item> out = new ArrayList<>();
        if (body == null || body.equals("null")) return out;
        JSONObject o = new JSONObject(body);
        List<String> keys = new ArrayList<>();
        Iterator<String> it = o.keys(); while (it.hasNext()) keys.add(it.next());
        Collections.sort(keys);
        if (keys.isEmpty()) return out;
        String last = p.getString("last_" + sec, null);
        String newest = keys.get(keys.size() - 1);
        p.edit().putString("last_" + sec, newest).apply();
        if (last == null) return out;              // first run: only remember where we are
        long old = System.currentTimeMillis() - 3L * 24 * 3600 * 1000;
        for (String k : keys) {
            if (k.compareTo(last) <= 0) continue;
            JSONObject e = o.optJSONObject(k); if (e == null) continue;
            if (e.optLong("ts", System.currentTimeMillis()) < old) continue;
            Item i = new Item(); i.key = k;
            if (sec.equals("log")) {
                if (me != null && me.length() > 0 && me.equals(e.optString("c"))) continue;   // what you did yourself
                String t = e.optString("t", "");
                if (t.length() == 0) continue;
                i.title = t.contains("tribuna") ? "🎤 Tribuna da OPCE" : t.contains("Crise") || t.contains("crise") ? "🚨 Crise na OPCE"
                    : t.contains("esolução") ? "📜 Resolução da OPCE" : t.contains("guerra") ? "⚔️ Guerra" : t.contains("caso") ? "🚓 Caso continental" : "🏛️ OPCE";
                i.text = t;
            } else {
                i.title = e.optString("t", "Novidade na Eurásia");
                String x = e.optString("x", "");
                String k2 = e.optString("k", "");
                String pre = k2.equals("crime") ? "Crime · " : k2.equals("resolvido") ? "Resolvido · " : "Notícia nacional · ";
                i.text = pre + country(e.optString("c")) + (x.length() > 0 ? " — " + x : "");
            }
            out.add(i);
        }
        return out;
    }

    static void check(Context ctx) throws Exception {
        SharedPreferences p = ctx.getSharedPreferences("eurasia", MODE_PRIVATE);
        String me = p.getString("me", "");
        List<Item> all = new ArrayList<>();
        try { all.addAll(fresh(p, "log", me)); } catch (Exception ignored) {}
        try { all.addAll(fresh(p, "feed", me)); } catch (Exception ignored) {}
        if (all.isEmpty()) return;

        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Notícias da Eurásia", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Crises, crimes, eventos, resoluções e a tribuna da OPCE");
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);

        if (all.size() > 4) {
            Notification.InboxStyle st = new Notification.InboxStyle();
            for (int i = Math.max(0, all.size() - 7); i < all.size(); i++) st.addLine(all.get(i).title + ": " + all.get(i).text);
            st.setSummaryText(all.size() + " novidades");
            nm.notify((int) (System.currentTimeMillis() % 100000), builder(ctx).setContentTitle("🌍 " + all.size() + " novidades na Eurásia")
                .setContentText(all.get(all.size() - 1).title).setStyle(st).setContentIntent(pi).build());
            return;
        }
        for (Item i : all) {
            nm.notify(i.key.hashCode(), builder(ctx).setContentTitle(i.title).setContentText(i.text)
                .setStyle(new Notification.BigTextStyle().bigText(i.text)).setContentIntent(pi).build());
        }
    }

    static Notification.Builder builder(Context ctx) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, CHANNEL) : new Notification.Builder(ctx);
        return b.setSmallIcon(android.R.drawable.stat_notify_chat).setAutoCancel(true).setColor(0xFFFFD166);
    }
}

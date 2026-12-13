package com.twilight.shibuya;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;

@CapacitorPlugin(name = "Gallery")
public class GalleryPlugin extends Plugin {
    @PluginMethod public void save(PluginCall call) {
        String name = "Shibuya-" + System.currentTimeMillis() + ".png";
        if (Build.VERSION.SDK_INT < 29) {
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("image/png");
            intent.putExtra(Intent.EXTRA_TITLE, name);
            startActivityForResult(call, intent, "picked");
            return;
        }
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues row = new ContentValues();
        row.put(MediaStore.Images.Media.DISPLAY_NAME, name);
        row.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        row.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Shibuya Twilight");
        row.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri target = null;
        try {
            target = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, row);
            write(call, target);
            row.clear();
            row.put(MediaStore.Images.Media.IS_PENDING, 0);
            resolver.update(target, row, null, null);
            call.resolve();
        } catch (Exception e) {
            if (target != null) resolver.delete(target, null, null);
            call.reject("Photo could not be saved", e);
        }
    }

    @ActivityCallback private void picked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Cancelled");
            return;
        }
        try {
            write(call, result.getData().getData());
            call.resolve();
        } catch (Exception e) {
            call.reject("Photo could not be saved", e);
        }
    }

    private void write(PluginCall call, Uri target) throws IOException {
        String data = call.getString("data");
        if (target == null || data == null || !data.startsWith("iVBORw0KGgo") || data.length() > 16000000)
            throw new IOException("Invalid image");
        try (OutputStream out = getContext().getContentResolver().openOutputStream(target)) {
            if (out == null) throw new IOException("Could not open output");
            out.write(Base64.decode(data, Base64.DEFAULT));
        }
    }
}

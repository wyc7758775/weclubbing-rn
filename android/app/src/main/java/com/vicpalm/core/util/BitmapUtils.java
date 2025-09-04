package com.vicpalm.core.util;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Bitmap.Config;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff.Mode;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.media.ThumbnailUtils;
import android.text.TextUtils;

import android.os.Environment;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import android.app.Activity;
import android.net.Uri;
import java.io.IOException;
import java.io.FileNotFoundException;
import java.io.InputStream;
import android.content.ContentResolver;
import android.os.ParcelFileDescriptor;
import java.io.FileDescriptor;

/**
 * 
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public final class BitmapUtils {

    /**
     * 绘制圆角图片
     *
     * @param bitmap 需要修改的图片
     * @param pixels 圆角的弧度
     * @return 圆角图片
     */
    // 参考资料: http://blog.csdn.net/c8822882/article/details/6906768
    public static Bitmap toRoundCorner(Bitmap bitmap, int pixels) {
        Bitmap roundCornerBitmap = Bitmap.createBitmap(bitmap.getWidth(),
                bitmap.getHeight(), Config.ARGB_8888);
        Canvas canvas = new Canvas(roundCornerBitmap);
        int color = 0xff424242;
        Paint paint = new Paint();
        paint.setColor(color);
        // 防止锯齿
        paint.setAntiAlias(true);
        Rect rect = new Rect(0, 0, bitmap.getWidth(), bitmap.getHeight());
        RectF rectF = new RectF(rect);
        float roundPx = pixels;
        // 相当于清屏
        canvas.drawARGB(0, 0, 0, 0);
        // 先画了一个带圆角的矩形
        canvas.drawRoundRect(rectF, roundPx, roundPx, paint);
        paint.setXfermode(new PorterDuffXfermode(Mode.SRC_IN));
        // 再把原来的bitmap画到现在的bitmap！！！注意这个理解
        canvas.drawBitmap(bitmap, rect, rect, paint);
        return roundCornerBitmap;
    }

    /**
     * 获取缩略图, 适用于sdk8， 高版本可能会出现异常,高版本推荐使用extractMiniThumb方法
     *
     * @param bitmap
     * @param i      缩小倍数
     * @return
     */
    public static Bitmap toExtractThumbnail(Bitmap bitmap, int i) {
        return ThumbnailUtils.extractThumbnail(bitmap, bitmap.getWidth() / i,
                bitmap.getHeight() / i);
    }


    /**
     * 获取缩略图,适用于sdk8，高版本可能会出现异常,推荐使用 {@link BitmapUtils#extractMiniThumb(Bitmap, int, int)}
     *
     * @param bitmap
     * @param width
     * @param height
     * @return
     */
    public static Bitmap toExtractThumbnail(Bitmap bitmap, int width, int height) {
        return ThumbnailUtils.extractThumbnail(bitmap, width, height);
    }

    /**
     * 可用于生成缩略图。
     * <p/>
     *
     * @param source
     */
    public static Bitmap extractMiniThumb(Bitmap source, int width, int height) {
        return extractMiniThumb(source, width, height, true);
    }

    /**
     * 可用于生成缩略图。
     *
     * @param source
     * @param width
     * @param height
     * @param recycle
     * @return
     */
    public static Bitmap extractMiniThumb(Bitmap source, int width, int height, boolean recycle) {
        if (source == null) {
            return null;
        }

        float scale;
        if (source.getWidth() < source.getHeight()) {
            scale = width / (float) source.getWidth();
        } else {
            scale = height / (float) source.getHeight();
        }
        Matrix matrix = new Matrix();
        matrix.setScale(scale, scale);
        Bitmap miniThumbnail = transform(matrix, source, width, height, false);

        if (recycle && miniThumbnail != source) {
            //source.recycle();
        }
        return miniThumbnail;
    }

    /**
     *
     * @param scaler
     * @param source
     * @param targetWidth
     * @param targetHeight
     * @param scaleUp
     * @return
     */
    private static Bitmap transform(Matrix scaler, Bitmap source,
                                    int targetWidth, int targetHeight, boolean scaleUp) {
        int deltaX = source.getWidth() - targetWidth;
        int deltaY = source.getHeight() - targetHeight;
        if (!scaleUp && (deltaX < 0 || deltaY < 0)) {
            Bitmap b2 = Bitmap.createBitmap(targetWidth, targetHeight,
                    Config.ARGB_8888);
            Canvas c = new Canvas(b2);

            int deltaXHalf = Math.max(0, deltaX / 2);
            int deltaYHalf = Math.max(0, deltaY / 2);
            Rect src = new Rect(deltaXHalf, deltaYHalf, deltaXHalf
                    + Math.min(targetWidth, source.getWidth()), deltaYHalf
                    + Math.min(targetHeight, source.getHeight()));
            int dstX = (targetWidth - src.width()) / 2;
            int dstY = (targetHeight - src.height()) / 2;
            Rect dst = new Rect(dstX, dstY, targetWidth - dstX, targetHeight
                    - dstY);
            c.drawBitmap(source, src, dst, null);
            return b2;
        }
        float bitmapWidthF = source.getWidth();
        float bitmapHeightF = source.getHeight();

        float bitmapAspect = bitmapWidthF / bitmapHeightF;
        float viewAspect = (float) targetWidth / targetHeight;

        if (bitmapAspect > viewAspect) {
            float scale = targetHeight / bitmapHeightF;
            if (scale < .9F || scale > 1F) {
                scaler.setScale(scale, scale);
            } else {
                scaler = null;
            }
        } else {
            float scale = targetWidth / bitmapWidthF;
            if (scale < .9F || scale > 1F) {
                scaler.setScale(scale, scale);
            } else {
                scaler = null;
            }
        }

        Bitmap b1;
        if (scaler != null) {
            b1 = Bitmap.createBitmap(source, 0, 0, source.getWidth(),
                    source.getHeight(), scaler, true);
        } else {
            b1 = source;
        }

        int dx1 = Math.max(0, b1.getWidth() - targetWidth);
        int dy1 = Math.max(0, b1.getHeight() - targetHeight);

        Bitmap b2 = Bitmap.createBitmap(b1, dx1 / 2, dy1 / 2, targetWidth,
                targetHeight);

        if (b1 != source) {
            b1.recycle();
        }

        return b2;
    }


    /**
     * 绘制圆形图片
     *
     * @param source
     * @param min
     * @return
     */
    public static Bitmap createCircleImage(Bitmap source, int min) {
        //生成一个大小和圆的直径相等的图像
        final Bitmap target = Bitmap.createBitmap(min, min, Config.ARGB_8888);
        /**
         * 产生一个与该图像同样大小的画布
         */
        final Canvas canvas = new Canvas(target);
        final Paint paint = new Paint();
        paint.setAntiAlias(true);
        /**
         * 首先绘制圆形
         */
        canvas.drawCircle(min / 2, min / 2, min / 2, paint);
        /**
         * 使用SRC_IN
         */
        paint.setXfermode(new PorterDuffXfermode(Mode.SRC_IN));
        /**
         * 绘制图片
         */
        int y = source.getHeight();
        int x = source.getWidth();
        canvas.drawBitmap(source, -x / 2 + min / 2, -y / 2 + min / 2, paint);
        return target;
    }

    /**
     * 绘制圆形图片
     *
     * @param context
     * @param source  资源文件
     * @param min     直径
     * @return
     */
    public static Bitmap createCircleImage(Context context, int source, int min) {
        return createCircleImage(BitmapFactory.decodeResource(context.getResources(),
                source), min);
    }

    /**
     * 绘制圆形图片
     *
     * @param bitmap      图片
     * @param border      边框大小
     * @param borderColor 边框颜色
     * @param bgColor     背景颜色
     * @return {@link Bitmap}
     */
    public static Bitmap createCircleImage(Bitmap bitmap, int border, int borderColor, int bgColor) {
        return createCircleImageWithBackground(createCircleImageWithBoder(bitmap, border, borderColor), bgColor);
    }

    /**
     * 绘制圆形图片
     *
     * @param bitmap
     * @param min
     * @param border
     * @param borderColor
     * @param bgColor
     * @return
     */
    public static Bitmap createCircleImage(Bitmap bitmap, int min, int border,
                                           int borderColor, int bgColor) {
        return createCircleImageWithBoder(createCircleImageWithBackground(
                createCircleImage(bitmap, min), bgColor), border, borderColor);
    }

    /**
     * 绘制圆形图片
     *
     * @param context
     * @param source
     * @param min         直径
     * @param border
     * @param borderColor
     * @param bgColor
     * @return
     */
    public static Bitmap createCircleImage(Context context, int source, int min, int border,
                                           int borderColor, int bgColor) {
        return createCircleImageWithBoder(createCircleImageWithBackground(createCircleImage(context, source, min), bgColor), border, borderColor);
    }

    /**
     * 绘制有边框的圆形图片
     *
     * @param bitmap
     * @param border
     * @param boderColor
     * @return
     */
    public static Bitmap createCircleImageWithBoder(Bitmap bitmap, int border, int boderColor) {
        final Bitmap target = Bitmap.createBitmap(bitmap.getWidth(), bitmap.getHeight(),
                Config.ARGB_8888);
        final Canvas canvas = new Canvas(target);
        final Paint bPaint = new Paint();
        bPaint.setAntiAlias(true);
        bPaint.setColor(boderColor);

        //绘制图像
        bPaint.setStyle(Paint.Style.FILL);
        canvas.drawBitmap(bitmap, 0, 0, bPaint);

        //绘制边框
        bPaint.setStyle(Paint.Style.STROKE);
        bPaint.setStrokeWidth(border);
        final float boderR = (int) (bitmap.getWidth()/2-bPaint.getStrokeWidth()/2);
        canvas.drawCircle(bitmap.getWidth() / 2, bitmap.getHeight() / 2, boderR, bPaint);
        return target;
    }

    /**
     * 绘制有背景颜色的圆形图片
     *
     * @param bitmap
     * @param bgColor
     * @return {@link Bitmap}
     */
    public static Bitmap createCircleImageWithBackground(Bitmap bitmap, int bgColor) {
        final Bitmap target = Bitmap.createBitmap(bitmap.getWidth(), bitmap.getHeight(),
                Config.ARGB_8888);
        final Canvas canvas = new Canvas(target);
        //绘制边框
        final Paint bPaint = new Paint();
        bPaint.setAntiAlias(true);
        bPaint.setStrokeWidth(5);
        bPaint.setColor(bgColor);
        //绘制背景
        bPaint.setStyle(Paint.Style.FILL);
        final int boderR = (int) ((bitmap.getWidth() - bPaint.getStrokeWidth()) / 2);
        canvas.drawCircle(bitmap.getWidth() / 2, bitmap.getHeight() / 2, boderR, bPaint);

        //绘制图像
        bPaint.setStyle(Paint.Style.FILL);
        canvas.drawBitmap(bitmap, 0, 0, bPaint);

        return target;
    }


    /**********************************************************************
     * 绘制正六边形
     **********************************************************************/
    /**
     * 绘制正六边形
     *
     * @param width
     * @param height
     * @return {@link Bitmap}
     */
    public static Bitmap createHexagonImage(int width, int height, int color, Paint.Style style) {
        final Bitmap target = Bitmap.createBitmap(width, height, Config.ARGB_8888);
        final Canvas canvas = new Canvas(target);
        final Path path = new Path();
        final Paint p = new Paint();
        p.setColor(color);
        p.setStyle(style);
        path.moveTo(width / 4, 0);
        path.lineTo(width / 4 * 3, 0);
        path.lineTo(width, height / 2);
        path.lineTo(width / 4 * 3, height);
        path.lineTo(width / 4, height);
        path.lineTo(0, height / 2);
        path.close();//封闭
        canvas.drawPath(path, p);
        return target;
    }


    /**
     * 六角形图像
     *
     * @param bitmap
     * @param width
     * @param height
     * @return
     */
    public static Bitmap createHexagonImage(Bitmap bitmap, int width, int height, int color) {
        final Bitmap target = Bitmap.createBitmap(width, height, Config.ARGB_8888);
        final Canvas canvas = new Canvas(target);
        final Paint p = new Paint();
        canvas.drawBitmap(createHexagonImage(width, height, color, Paint.Style.FILL), 0, 0, p);
        p.setXfermode(new PorterDuffXfermode(Mode.SRC_IN));

        //获取图片的缩略图
        canvas.drawBitmap(extractMiniThumb(bitmap, width, height), 0, 0, p);
        return target;
    }

    /**
     * @param bitmap
     * @param width
     * @param height
     * @param boder
     * @param boderColor
     * @param bgColor
     * @return
     */
    public static Bitmap createHexagonImage(Bitmap bitmap, int width, int height, int boder, int boderColor, int bgColor) {
        //取最小的边作为bitmap的最长的变画图
        int pathLength = 0;
        if (width >= height) {
            pathLength = height;
        } else {
            pathLength = width;
        }

        //在一个长和宽的比例是15:13的矩形中可绘制一个正六边形
        int bgX = pathLength;
        int bgY = bgX / 15 * 13;

        final Bitmap target = Bitmap.createBitmap(bgX, bgY, Config.ARGB_8888);
        final Canvas canvas = new Canvas(target);
        final Paint p = new Paint();
        p.setAntiAlias(true);

        //绘制一个实心六边形为边框
        final Bitmap borderBitmap = createHexagonImage(bgX, bgY, boderColor, Paint.Style.FILL);
        canvas.drawBitmap(borderBitmap, 0, 0, p);

        int imgX = pathLength - boder;
        int imgY = imgX / 15 * 13;

        //绘制一个实心六边形为背景
        final Bitmap bgBitmap = createHexagonImage(imgX, imgY, bgColor, Paint.Style.FILL);
        canvas.drawBitmap(bgBitmap, (bgX - bgBitmap.getWidth()) / 2, (bgY - bgBitmap.getHeight()) / 2, p);

        //绘制圆角图
        final Bitmap imgbitmap = createHexagonImage(bitmap, imgX, imgY, bgColor);//获取六边形图
        canvas.drawBitmap(imgbitmap, (bgX - imgbitmap.getWidth()) / 2, (bgY - imgbitmap.getHeight()) / 2, p);
        return target;
    }

    /**
     * 创建六边形位图
     *
     * @param bitmap
     * @param width
     * @param height
     * @param boder
     * @param boderColor
     * @return
     */
    public static Bitmap createHexagonImage(Bitmap bitmap, int width, int height, int boder, int boderColor) {
        return createHexagonImage(bitmap, width, height, boder, boderColor, Color.GRAY);
    }
	
	/**
     * 压缩图片至Size
     */
    public static void doCompressBitmapToSize(final Activity activity,String path,int size,Callback successCb,Callback failedCb){
       
        try {
			Uri imageUri = Uri.parse(path);
			Bitmap bitmap = getBitmapFromUri(activity,imageUri);
			
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, 70, output);
            //按70%的压缩，一直压缩到合适为止
            int options = 70;
            while (output.toByteArray().length > size && options >= 20) {
                output.reset(); //清空output
                bitmap.compress(Bitmap.CompressFormat.JPEG, options, output);//这里压缩options%，把压缩后的数据存放到output中
				options = options -10;
            }
			
			byte[] result = output.toByteArray();
			Bitmap bitmapout = BitmapFactory.decodeByteArray(result, 0, result.length);
			String nPath = saveBitmap(bitmapout);
			WritableMap response = Arguments.createMap();
            response.putString("uri", nPath);
            response.putDouble("size", output.toByteArray().length);
            // Invoke success
			output.close();
			bitmap.recycle();
			bitmapout.recycle();
            successCb.invoke(response);
			
        }catch (Exception e) {
            e.printStackTrace();
			WritableMap response = Arguments.createMap();
			response.putString("error", String.valueOf(e));
			failedCb.invoke(response);
			//Log.e(TAG, "an error occured while writing file...", e);  
        }

    }
	
	
	public static Bitmap getBitmapFromUri(Context context, Uri uri) {
        try {
            ParcelFileDescriptor parcelFileDescriptor =
                    context.getContentResolver().openFileDescriptor(uri, "r");
            FileDescriptor fileDescriptor = parcelFileDescriptor.getFileDescriptor();
            Bitmap image = BitmapFactory.decodeFileDescriptor(fileDescriptor);
            parcelFileDescriptor.close();
            return image;
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
	
	public static String saveBitmap(Bitmap bitmap) {
        if (bitmap == null) {
            return "";
        }
		
        // 判断是否可以对SdCard进行操作
        if (Environment.getExternalStorageState().equals(Environment.MEDIA_MOUNTED)) {
            //生成路径
			String root = Environment.getExternalStorageDirectory().getAbsolutePath();
			String dirName = "weclubbing";
			File appDir = new File(root , dirName);
			if (!appDir.exists()) {
				appDir.mkdirs();
			}
			//文件名为时间
			long timeStamp = System.currentTimeMillis();
			SimpleDateFormat sdf=new SimpleDateFormat("yyyy-MM-dd-HH:mm:ss");
			String sd = sdf.format(new Date(timeStamp));
			String fileName = sd + ".jpg";
        
			//获取文件
			File file = new File(appDir, fileName);

            FileOutputStream out = null;
            try {
                out = new FileOutputStream(file);
                bitmap.compress(Bitmap.CompressFormat.JPEG, 100, out);
            } catch (FileNotFoundException e) {
                e.printStackTrace();
            }

            try {
                out.flush();
                out.close();
            } catch (IOException e) {
                e.printStackTrace();
            }
			
			return file.getPath();
        }
		return "";
    }
	
	public static String getDirName(String filePath) {
        if (TextUtils.isEmpty(filePath)) {
            return filePath;
        } else {
            int lastSep = filePath.lastIndexOf(File.separator);
            return lastSep == -1 ? "" : filePath.substring(0, lastSep + 1);
        }
    }
	

}
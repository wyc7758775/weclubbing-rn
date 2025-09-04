package com.weclubbing;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.support.annotation.Nullable;
import android.util.AttributeSet;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.RelativeLayout;
import android.widget.TextView;

import com.facebook.react.uimanager.annotations.ReactProp;
import com.tencent.rtmp.ui.TXCloudVideoView;

/**
 * Created by mac on 2019/12/24.
 */

public class IPlayLayout extends LinearLayout {
    //private TextView textView;
    public  int mScreenWidth = 0;
    public  int mScreenHeight = 0;
    //private TXCloudVideoView txCloudVideoView;
    public IPlayLayout(Context context) {
        super(context);
        //this.removeAllViews();

        //this.removeAllViews();
        //this.removeAllViewsInLayout();

        //Activity activity=MainActivity.myContext.getCurrentActivity();
        //TXCloudVideoView mTXCloudVideoView = (TXCloudVideoView)View.inflate(activity,R.layout.tx_view, null);
        //this.addView(mTXCloudVideoView);
        //this.postInvalidate();
        //init(context);

        WindowManager wm = (WindowManager) getContext()
                .getSystemService(Context.WINDOW_SERVICE);
        DisplayMetrics dm = new DisplayMetrics();
        wm.getDefaultDisplay().getMetrics(dm);
        //窗口的宽度
        mScreenWidth = dm.widthPixels;
        //窗口高度
        mScreenHeight = dm.heightPixels;


    }

    public IPlayLayout(Context context, AttributeSet attrs) {
        super(context, attrs);
        //init(context);
    }


    public IPlayLayout(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        //init(context);
    }
    /*@Override
    protected void onLayout(boolean changed, int left, int top, int right, int bottom) {
        Log.d("startPlay","onLayout");
        final int count = getChildCount();
        for (int i = 0; i < count; i++) {
            final View child = getChildAt(i);
            //if (child != rnIjkPlayer || child != rnAvCapture) {
            //} else {
                if (child.getVisibility() != View.GONE) {
                    child.layout(0, 0, right - left, bottom - top);
                }
            //}
        }
    }*/

   /* @Override
    public void requestLayout() {
        super.requestLayout();
        // The spinner relies on a measure + layout pass happening after it calls requestLayout().
        // Without this, the widget never actually changes the selection and doesn't call the
        // appropriate listeners. Since we override onLayout in our ViewGroups, a layout pass never
        // happens after a call to requestLayout, so we simulate one here.
        post(new Runnable(){
            @Override
            public void run() {
                // 就差一个 draw 重绘了
                measure(MeasureSpec.makeMeasureSpec(getWidth(), MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(getHeight(), MeasureSpec.EXACTLY));
                layout(getLeft(), getTop(), getRight(), getBottom());
                // 自定义样式处理
            }
        });
    }*/

    private final Runnable measureAndLayout = new Runnable() {
        @Override
        public void run() {
            measure(
                    MeasureSpec.makeMeasureSpec(getWidth(), MeasureSpec.EXACTLY),
                    MeasureSpec.makeMeasureSpec(getHeight(), MeasureSpec.EXACTLY));
            layout(getLeft(), getTop(), getRight(), getBottom());
        }
    };

    @Override
    public void requestLayout() {
        super.requestLayout();
        // The spinner relies on a measure + layout pass happening after it calls requestLayout().
        // Without this, the widget never actually changes the selection and doesn't call the
        // appropriate listeners. Since we override onLayout in our ViewGroups, a layout pass never
        // happens after a call to requestLayout, so we simulate one here.
        post(measureAndLayout);
    }


}

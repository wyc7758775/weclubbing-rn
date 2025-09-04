package com.weclubbing;

import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.DialogInterface;
import android.graphics.Point;
import android.view.Display;
import android.view.LayoutInflater;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/**
 * Created by at. on 2019/6/10.
 */

public class AlertDialogs {
    final int count = 5;

    private int image;
    private String msg;
    private String error;
    private String subtitle;
    private DialogInterface.OnClickListener leftClick;
    private DialogInterface.OnClickListener rightClick;
    private boolean isCancel = true;
    private String leftTitle;
    private String rightTitle;
    private Context mContext;
    private View showView;
    private LinearLayout layout;

    Dialog dialog;

    TextView tv_msg,tv_error,tv_back_msg;
    LinearLayout layout_back,layout_not,layout_action;
    Button btn_left,btn_right;
    TextView tv_back;
    LinearLayout msgLayout;
//    ScrollView scrollView;

    public static class Builder{

        private int image;
        private String msg;
        private String error;
        private String subtitle;
        private DialogInterface.OnClickListener leftClick;
        private String leftTitle;
        private DialogInterface.OnClickListener rightClick;
        private String rightTitle;
        private DialogInterface.OnClickListener notClick;
        private String mainTitle;
        private boolean isCountDown = false;
        private boolean isCloss = false;
        private DialogInterface.OnClickListener mainClick;
        private View showView;
        private Context mContext;
        private boolean isCancel = false;

        public Builder(Context context){
            this.mContext = context;
        }

        public Builder setImage(int image){
            this.image = image;
            return this;
        }

        public Builder setMsg(String msg){
            this.msg = msg;
            return this;
        }

        public Builder setError(String error){
            this.error = error;
            return this;
        }

        public Builder setSubtitle(String subtitle){
            this.subtitle = subtitle;
            return this;
        }

        public Builder setLeftClick(String title,DialogInterface.OnClickListener leftClick){
            this.leftTitle = title;
            this.leftClick = leftClick;
            return this;
        }

        public Builder setRightClick(String title,DialogInterface.OnClickListener rightClick){
            this.rightTitle = title;
            this.rightClick = rightClick;
            return this;
        }

        public Builder setNotClick(DialogInterface.OnClickListener notClick){
            this.notClick = notClick;
            return this;
        }

        public Builder setContentView(View view){
            this.showView = view;
            return this;
        }

        public Builder setCloss(boolean isCloss){
            this.isCloss = isCloss;
            return this;
        }

        public Builder setMainClick(DialogInterface.OnClickListener click){
            return setMainClick(null,true,click);
        }

        public Builder setMainClick(String mainTitle,DialogInterface.OnClickListener click){
            return setMainClick(mainTitle,false,click);
        }

        public Builder setMainClick(String mainTitle,boolean isCountDown,DialogInterface.OnClickListener click){
            this.mainClick = click;
            this.mainTitle = mainTitle;
            this.isCountDown = isCountDown;
            return this;
        }

        public Builder setCancel(boolean isCancel){
            this.isCancel = isCancel;
            return this;
        }

        public AlertDialogs build(){
            return new AlertDialogs(this);
        }

    }

    private AlertDialogs(Builder builder){
        this.image = builder.image;
        this.msg = builder.msg;
        this.error = builder.error;
        this.subtitle = builder.subtitle;
        this.leftClick = builder.leftClick;
        this.rightClick = builder.rightClick;
        this.leftTitle = builder.leftTitle;
        this.rightTitle = builder.rightTitle;
        this.showView = builder.showView;
        this.mContext = builder.mContext;
        this.isCancel = builder.isCancel;
        initView();
    }

    private void initView(){
        dialog = new Dialog(mContext, R.style.dialog);
        View view = LayoutInflater.from(mContext).inflate(R.layout.view_dialog,null);

//        scrollView = view.findViewById(R.id.dialog_scroll);
        tv_msg = view.findViewById(R.id.dialog_tv_msg);
        layout_action = view.findViewById(R.id.dialog_layout_action);
        layout = view.findViewById(R.id.dialog_view);
        msgLayout = view.findViewById(R.id.dialog_layout_msg);

        btn_left = view.findViewById(R.id.dialog_btn_left);
        btn_right = view.findViewById(R.id.dialog_btn_right);

        if(msg != null){
            view.findViewById(R.id.dialog_layout_msg).setVisibility(View.VISIBLE);
            tv_msg.setText(msg);
        }

        if(leftClick != null || rightClick != null){
            initAction();
        }

        if(this.showView != null){
//            scrollView.setVisibility(View.GONE);
            msgLayout.setVisibility(View.GONE);
            layout.addView(this.showView);
            layout.setVisibility(View.VISIBLE);
//            layout_back.setVisibility(View.GONE);
        }

        dialog.setContentView(view);

        dialog.setCancelable(isCancel);

        dialog.setCanceledOnTouchOutside(isCancel);

        Window dialogWindow = dialog.getWindow();

        WindowManager.LayoutParams lp = dialogWindow.getAttributes();

        lp.width = (int) (getScreen(mContext).x);

        dialogWindow.setBackgroundDrawableResource(android.R.color.transparent);
    }

    private void initAction(){

        layout_action.setVisibility(View.VISIBLE);

        if(leftClick != null){

            btn_left.setVisibility(View.VISIBLE);
            btn_left.setText(leftTitle);
            btn_left.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View view) {
                    leftClick.onClick(dialog,0);
                }
            });
        }

        if(rightClick !=  null){
            btn_right.setText(rightTitle);
            btn_right.setVisibility(View.VISIBLE);
            LinearLayout.LayoutParams lp1 = (LinearLayout.LayoutParams) btn_left.getLayoutParams();
            lp1.rightMargin = dp2px(mContext,20);
            LinearLayout.LayoutParams lp2 = (LinearLayout.LayoutParams) btn_right.getLayoutParams();
            lp2.leftMargin = dp2px(mContext,20);
            btn_right.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View view) {
                    rightClick.onClick(dialog,0);
                }
            });
        }
    }

    public void show(){
        dialog.show();
    }

    public void dismiss(){
        mContext = null;
        dialog.dismiss();
    }

    int dp2px(Context context, double dp) {
        final float scale = context.getResources().getDisplayMetrics().density;
        return (int) (dp * scale + 0.5f);
    }

    Point getScreen(Context context){
        Display display = ((Activity)context).getWindowManager().getDefaultDisplay();
        Point point = new Point();
        display.getSize(point);
        return point;
    }

}

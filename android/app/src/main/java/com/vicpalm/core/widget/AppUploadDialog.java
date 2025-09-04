package com.vicpalm.core.widget;

import android.app.Dialog;
import android.content.Context;
import android.content.DialogInterface;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup.LayoutParams;
import android.widget.Button;
import android.widget.TextView;
import android.widget.ProgressBar;
import android.app.Activity;
import android.app.AlertDialog;

import com.weclubbing.R;
import android.content.pm.PackageManager;
import android.support.v4.app.ActivityCompat;
import android.support.v4.content.ContextCompat;
import java.util.ArrayList;
import java.util.List;

import com.tbruyelle.rxpermissions2.RxPermissions;
import io.reactivex.functions.Consumer;
import android.provider.Settings;
import android.Manifest;
import android.content.Intent;
import android.net.Uri;

import android.os.Handler;


/**
 * 自定义dialog
 */
public class AppUploadDialog extends Dialog {
    public AppUploadDialog(Context context) {
        super(context);
    }

    public AppUploadDialog(Context context, int theme) {
        super(context, theme);

    }

    public static class Builder {
        private Context context;
        private String content;
        private String apkSize;
        private String versionStr;
        private String okUpload;
        private OnClickListener okUploadClickListener;
        private OnClickListener cancleClickListener;
        private OnClickListener installClickListener;
        private ProgressBar mProgressBar;
        private View progressView;
        private TextView progressText;
        private Button mBtn_upload;
        private Button mBtn_install;
        private AppUploadDialog mDialog;
        private boolean backCancle = true;

        private Handler mHandler = new Handler();

        Runnable runnable = new Runnable(){
            @Override
            public void run() {
                setReShow();
            }
        };


        public Builder setClose(OnClickListener listener) {
            this.cancleClickListener = listener;
            return this;
        }
        public Builder setOkUpload(OnClickListener listener) {
            this.okUploadClickListener = listener;
            return this;
        }
        public Builder setOkUpload(String okUpload, OnClickListener listener) {
            this.okUpload = okUpload;
            this.okUploadClickListener = listener;
            return this;
        }

        public Builder setInstall(OnClickListener listener) {
            this.installClickListener = listener;
            return this;
        }

        public Builder(Context context, boolean backCancle) {
            this.context = context;
            this.backCancle = backCancle;
        }

        public Builder setMessage(String content) {
            this.content = content;
            return this;
        }
        public Builder setApkSize(String apkSize) {
            this.apkSize = apkSize;
            return this;
        }
        public Builder setVersion(String versionStr) {
            this.versionStr = versionStr;
            return this;
        }


        public Builder setProgress(int progress) {
            this.mProgressBar.setProgress(progress);
            if(progress > 0){
                this.progressText.setText("已下载"+progress +"%,请耐心等候！");
                if(progress >= 100){
                    if(this.mBtn_install != null){
                        this.progressView.setVisibility(View.GONE);
                        this.mBtn_install.setVisibility(View.VISIBLE);
                    }
                }
            }
            return this;
        }

        private void setReShow() {
            if(backCancle){
               mDialog.dismiss();
            }else{
                mBtn_upload.setVisibility(View.GONE);
                progressView.setVisibility(View.VISIBLE);
            }
            okUploadClickListener.onClick(mDialog,
                DialogInterface.BUTTON_POSITIVE);

        }



        /**
         * request例子:
         * 不支持返回权限名;
         * 返回的权限结果:全部同意时值true,否则值为false
         */
        public void testRequest(Activity activity) {
            try{
                RxPermissions rxPermissions = new RxPermissions(activity);
                rxPermissions.request(permissionsGroup)
                    .subscribe(new Consumer<Boolean>() {
                        @Override
                        public void accept(Boolean aBoolean) throws Exception {
                            if(aBoolean == true){
                                //更新UI
                                mHandler.post(runnable);
                            }else{
                                new AlertDialog.Builder(activity).setTitle("存储权限被禁用")//设置对话框标题
                                        .setMessage("在线更新下载需要读写存储，请到应用设置-权限管理中打开存储权限，再重新打开APP进行更新？")//设置显示的内容
                                        .setPositiveButton("确定", new DialogInterface.OnClickListener() {//添加确定按钮
                                            @Override
                                            public void onClick(DialogInterface dialog, int which) {//确定按钮的响应事件
                                                goToAppSetting(activity);
                                                dialog.dismiss();
                                            }
                                        }).setNegativeButton("取消", new DialogInterface.OnClickListener() {//添加取消按钮
                                            @Override
                                            public void onClick(DialogInterface dialog, int which) {//取消按钮的响应事件
                                                dialog.dismiss();
                                            }
                                }).show();
                            }
                        }
                    });
            } catch(Exception e){
            }


        }

        /**
         * 权限组
         */
        private final String[] permissionsGroup = new String[]{
                Manifest.permission.WRITE_EXTERNAL_STORAGE,//存储卡写入权限
                Manifest.permission.READ_EXTERNAL_STORAGE,//存储卡读取权限
        };


        // 跳转到当前应用的设置界面
         private void goToAppSetting(Activity activity) {
                Intent intent = new Intent();
                intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                Uri uri = Uri.fromParts("package", activity.getPackageName(), null);
                intent.setData(uri);
                activity.startActivity(intent);
         }

        //创建dialog对象   主要就是这个方法,加载自定义布局文件
        public AppUploadDialog create() {
            LayoutInflater inflater = (LayoutInflater) context
                    .getSystemService(Context.LAYOUT_INFLATER_SERVICE);
            // instantiate the dialog with the custom Theme
            mDialog = new AppUploadDialog(context, R.style.UploadDialog);
            Activity activity = (Activity)context;
            mDialog.setCancelable(backCancle);
            View layout = inflater.inflate(R.layout.dialog_update, null);
            mDialog.addContentView(layout, new LayoutParams(
                    LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
            mBtn_upload = (Button) layout.findViewById(R.id.dialog_sbtn_upload);
            mBtn_install = (Button) layout.findViewById(R.id.dialog_sbtn_install);

            TextView mTvVersion = (TextView) layout.findViewById(R.id.dialog_tv_version);
            TextView mTvSize = (TextView) layout.findViewById(R.id.dialog_tv_size);
            TextView mTvContent = (TextView) layout.findViewById(R.id.dialog_tv_content);
            View rootContent = layout.findViewById(R.id.ll_root_content);
            mProgressBar = layout.findViewById(R.id.progressbar);
            progressView = layout.findViewById(R.id.download);
            progressText = layout.findViewById(R.id.progress_text);
            rootContent.setClickable(backCancle);
            rootContent.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    //if (backCancle){
                    //    dialog.dismiss();
                    //}

                }
            });
            mTvVersion.setText(versionStr+"");
            mTvSize.setText(apkSize+"");
            mTvContent.setText(content+"");

            if (cancleClickListener != null) {

            }
            if (okUploadClickListener != null) {
                mBtn_upload.setOnClickListener(new View.OnClickListener() {
                            public void onClick(View v) {
                            testRequest(activity);
                        }});
            }

             //点击安装
            if (installClickListener != null){
                mBtn_install.setOnClickListener(new View.OnClickListener() {
                                            public void onClick(View v) {
                                            installClickListener.onClick(mDialog,
                                                        DialogInterface.BUTTON_POSITIVE);
                                            }
                                        });
            }

            mDialog.setContentView(layout);
            return mDialog;
        }

    }

    public interface CallBackChecked {
        void callBackCheckedResult(boolean isChecked);
    }

}

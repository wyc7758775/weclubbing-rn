package com.weclubbing;

import android.Manifest;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.support.v4.app.ActivityCompat;
import android.support.v4.content.ContextCompat;
import android.text.TextUtils;
import android.app.Activity;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Callback;

import java.util.ArrayList;
import java.util.List;

import static com.alibaba.sdk.android.ams.common.global.AmsGlobalHolder.getPackageName;

public class RequestPermissionModule extends ReactContextBaseJavaModule {
    public RequestPermissionModule(ReactApplicationContext context) {
        super(context);
        MainActivity.myContext = context;
    }


    /**
     * 需要进行检测的权限数组
     */
    protected String[] needPermissions = {
            Manifest.permission.ACCESS_COARSE_LOCATION,//定位权限
            Manifest.permission.ACCESS_FINE_LOCATION,//定位权限
            Manifest.permission.WRITE_EXTERNAL_STORAGE,//存储卡写入权限
            Manifest.permission.READ_EXTERNAL_STORAGE,//存储卡读取权限
            Manifest.permission.READ_PHONE_STATE,//读取手机状态权限
            Manifest.permission.CALL_PHONE,//打电话
            Manifest.permission.CAMERA,//打开相机
            Manifest.permission.REQUEST_INSTALL_PACKAGES,//允许安装
            Manifest.permission.READ_CONTACTS,//允许读取通讯录
            Manifest.permission.WRITE_CONTACTS,
            Manifest.permission.RECORD_AUDIO,
    };

    AlertDialog  dialog;

    private static final int PERMISSON_REQUESTCODE = 0;

    @Override
    public String getName() {
        //getName方法中的命名名称，JS中调用android需要
        return "RequestPermission";
    }

    /**
     * 检查权限
     */
    private void checkPermissions(String... permissions) {
        List<String> needRequestPermissonList = findDeniedPermissions(permissions);
        Activity currentActivity = getCurrentActivity();
        if (null != needRequestPermissonList
                && needRequestPermissonList.size() > 0) {
            ActivityCompat.requestPermissions(currentActivity,
                    needRequestPermissonList.toArray(
                            new String[needRequestPermissonList.size()]),
                    PERMISSON_REQUESTCODE);
        }
    }

    /**
     * 获取权限集中需要申请权限的列表
     *
     * @param permissions
     * @return
     * @since 2.5.0
     */
    private List<String> findDeniedPermissions(String[] permissions) {
        List<String> needRequestPermissonList = new ArrayList<String>();
        Activity currentActivity = getCurrentActivity();
        for (String perm : permissions) {
            if (ContextCompat.checkSelfPermission(currentActivity,
                    perm) != PackageManager.PERMISSION_GRANTED
                    || ActivityCompat.shouldShowRequestPermissionRationale(
                    currentActivity, perm)) {
                needRequestPermissonList.add(perm);
            }
        }
        return needRequestPermissonList;
    }



    /**
     * 检测是否有的权限都已经授权
     *
     * @param grantResults
     */
    private boolean verifyPermissions(int[] grantResults) {
        for (int result : grantResults) {
            if (result != PackageManager.PERMISSION_GRANTED) {
                return false;
            }
        }
        return true;
    }

    public void onRequestPermissionsResult(int requestCode,String[] permissions, int[] paramArrayOfInt) {
        if (requestCode == PERMISSON_REQUESTCODE) {
            if (!verifyPermissions(paramArrayOfInt)) {
                //showMissingPermissionDialog();
                //isNeedCheck = false;
            }
        }
    }
    @ReactMethod
    public void checkAllPermissions(){
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            this.checkPermissions(needPermissions);
        }

    }

    /**
     * 通讯录
     */
    @ReactMethod
    public void checkContactsPermissions(){
        /**
         * 需要进行检测的权限数组
         */
        String[] locationPermission = {
                Manifest.permission.READ_CONTACTS,
                Manifest.permission.WRITE_CONTACTS
        };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            // 检查该权限是否已经获取
            Activity currentActivity = getCurrentActivity();
            int i = ContextCompat.checkSelfPermission(currentActivity, locationPermission[0]);
            // 权限是否已经 授权 GRANTED---授权  DINIED---拒绝
            if (i != PackageManager.PERMISSION_GRANTED) {
                boolean b = ActivityCompat.shouldShowRequestPermissionRationale(currentActivity,locationPermission[0]);
                List<String> needRequestPermissonList = new ArrayList<String>();
                needRequestPermissonList.add(locationPermission[0]);
                needRequestPermissonList.add(locationPermission[1]);
                if(b){
                    ActivityCompat.requestPermissions(currentActivity,
                            needRequestPermissonList.toArray(
                                    new String[needRequestPermissonList.size()]),
                            PERMISSON_REQUESTCODE);
                }else{
                    showDialogTipUserGoToAppSettting("通讯录权限被禁止","请在-应用设置-权限-中，开启读取通讯录权限，否则无法使用一键保存通讯录功能");
                }
            }
        }

    }


    /**
     * 通讯录
     */
    @ReactMethod
    public boolean checkContactsPermissionsIsAllow(){
        /**
         * 需要进行检测的权限数组
         */
        String[] locationPermission = {
                Manifest.permission.READ_CONTACTS,
                Manifest.permission.WRITE_CONTACTS
        };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            // 检查该权限是否已经获取
            Activity currentActivity = getCurrentActivity();
            int i = ContextCompat.checkSelfPermission(currentActivity, locationPermission[0]);
            // 权限是否已经 授权 GRANTED---授权  DINIED---拒绝
            if (i != PackageManager.PERMISSION_GRANTED) {
                boolean b = ActivityCompat.shouldShowRequestPermissionRationale(currentActivity,locationPermission[0]);
                List<String> needRequestPermissonList = new ArrayList<String>();
                needRequestPermissonList.add(locationPermission[0]);
                if(b){
                    ActivityCompat.requestPermissions(currentActivity,
                            needRequestPermissonList.toArray(
                                    new String[needRequestPermissonList.size()]),
                            PERMISSON_REQUESTCODE);
                    return true;
                }else{
                    return false;
                }

            }else{
                return true;
            }
        }else{
            return true;
        }

    }


    /**
     * 定位监测
     */
    @ReactMethod
    public void checkCameraPermissions(){
        /**
         * 需要进行检测的权限数组
         */
        String[] locationPermission = {
                Manifest.permission.CAMERA
        };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            // 检查该权限是否已经获取
            Activity currentActivity = getCurrentActivity();
            int i = ContextCompat.checkSelfPermission(currentActivity, locationPermission[0]);
            // 权限是否已经 授权 GRANTED---授权  DINIED---拒绝
            if (i != PackageManager.PERMISSION_GRANTED) {
                boolean b = ActivityCompat.shouldShowRequestPermissionRationale(currentActivity,locationPermission[0]);
                List<String> needRequestPermissonList = new ArrayList<String>();
                needRequestPermissonList.add(locationPermission[0]);
                if(b){
                    ActivityCompat.requestPermissions(currentActivity,
                            needRequestPermissonList.toArray(
                                    new String[needRequestPermissonList.size()]),
                            PERMISSON_REQUESTCODE);
                }else{
                    showDialogTipUserGoToAppSettting("相机权限被禁止","请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能");
                }
            }
        }

    }

    /**
     * 定位监测
     */
    @ReactMethod
    public void checkLocationPermissions(){
        /**
         * 需要进行检测的权限数组
         */
        String[] locationPermission = {
                Manifest.permission.ACCESS_COARSE_LOCATION,//定位权限
                Manifest.permission.ACCESS_FINE_LOCATION,//定位权限
        };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            // 检查该权限是否已经获取
            Activity currentActivity = getCurrentActivity();
           int i = ContextCompat.checkSelfPermission(currentActivity, locationPermission[0]);
           // 权限是否已经 授权 GRANTED---授权  DINIED---拒绝
           if (i != PackageManager.PERMISSION_GRANTED) {
                boolean b = ActivityCompat.shouldShowRequestPermissionRationale(currentActivity,locationPermission[0]);
               List<String> needRequestPermissonList = new ArrayList<String>();
               needRequestPermissonList.add(locationPermission[0]);
               needRequestPermissonList.add(locationPermission[1]);
                if(b){
                    ActivityCompat.requestPermissions(currentActivity,
                            needRequestPermissonList.toArray(
                                    new String[needRequestPermissonList.size()]),
                            PERMISSON_REQUESTCODE);
                }else{
                    showDialogTipUserGoToAppSettting("定位权限被禁止","请在-应用设置-权限-中，开启定位权限，否则无法定位到当前城市，开启后关闭并重新打开该功能");
                }
           }
        }

    }



    /**
     * 定位监测
     */
    @ReactMethod
    public void checkInstallPermissions(){
        /**
         * 需要进行检测的权限数组
         */
        String[] locationPermission = {
                Manifest.permission.REQUEST_INSTALL_PACKAGES,//安装
        };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            // 检查该权限是否已经获取
            Activity currentActivity = getCurrentActivity();
            int i = ContextCompat.checkSelfPermission(currentActivity, locationPermission[0]);
            // 权限是否已经 授权 GRANTED---授权  DINIED---拒绝
            if (i != PackageManager.PERMISSION_GRANTED) {
                boolean b = ActivityCompat.shouldShowRequestPermissionRationale(currentActivity,locationPermission[0]);
                List<String> needRequestPermissonList = new ArrayList<String>();
                needRequestPermissonList.add(locationPermission[0]);
                needRequestPermissonList.add(locationPermission[1]);
                if(b){
                    ActivityCompat.requestPermissions(currentActivity,
                            needRequestPermissonList.toArray(
                                    new String[needRequestPermissonList.size()]),
                            PERMISSON_REQUESTCODE);
                }else{
                    showDialogTipUserGoToAppSettting("安装权限被禁止","请在-应用设置-权限-中，开启自动安装权限，否则完成自动更新");
                }
            }
        }

    }



    // 提示用户去应用设置界面手动开启权限
     private void showDialogTipUserGoToAppSettting(String title,String messege) {
         Activity currentActivity = getCurrentActivity();
         dialog = new AlertDialog.Builder(currentActivity)
                        .setTitle(title)
                        .setMessage(messege)
                        .setPositiveButton("立即开启", new DialogInterface.OnClickListener() {
                      @Override
                public void onClick(DialogInterface dialog, int which) {
                         // 跳转到应用设置界面
                         goToAppSetting();
                         }
                })
                .setNegativeButton("取消", new DialogInterface.OnClickListener() {
                    @Override
                     public void onClick(DialogInterface dialog, int which) {
                    }
                }).setCancelable(false).show();
             }
         // 跳转到当前应用的设置界面
         private void goToAppSetting() {
              Activity currentActivity = getCurrentActivity();
                Intent intent = new Intent();
                intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                Uri uri = Uri.fromParts("package", currentActivity.getPackageName(), null);
                intent.setData(uri);
                currentActivity.startActivity(intent);
         }


    @ReactMethod
    public void dataToJS(Callback successBack, Callback errorBack){
        try{
            Activity currentActivity = getCurrentActivity();
            String result = currentActivity.getIntent().getStringExtra("data");
            if (TextUtils.isEmpty(result)){
                result = "没有数据";
            }
            successBack.invoke(result);
        }catch (Exception e){
            errorBack.invoke(e.getMessage());
        }
    }
}

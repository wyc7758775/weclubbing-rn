package com.weclubbing;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.DialogInterface;

import android.provider.Settings;
import android.content.SharedPreferences;

import android.os.Build;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.support.v4.app.ActivityCompat;
import android.support.v4.content.ContextCompat;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.TextView;
import android.widget.LinearLayout;
import android.widget.Toast;
import android.support.annotation.Nullable;
import android.os.Handler;
import android.content.res.Configuration;
import android.content.res.Resources;
import com.rnfs.RNFSPackage;
import org.devio.rn.splashscreen.SplashScreen;

import android.graphics.Color;

import android.app.NotificationChannel;
import android.app.NotificationManager;

import com.alibaba.sdk.android.push.CloudPushService;
import com.alibaba.sdk.android.push.CommonCallback;
import com.alibaba.sdk.android.push.noonesdk.PushServiceFactory;
import com.alibaba.sdk.android.push.register.HuaWeiRegister;

import com.alibaba.sdk.android.push.register.MiPushRegister;
import com.tencent.rtmp.TXLiveBase;

import com.alipay.apmobilesecuritysdk.face.APSecuritySdk;
import com.facebook.react.ReactActivity;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.huawei.android.hms.agent.HMSAgent;
import com.huawei.android.hms.agent.common.handler.ConnectHandler;
import com.huawei.android.hms.agent.push.handler.GetTokenHandler;
import com.noober.background.BackgroundLibrary;
//import com.umeng.analytics.MobclickAgent;
import java.util.ArrayList;
import java.util.List;
import com.tbruyelle.rxpermissions2.RxPermissions;

///initApplication
import com.hyphenate.chat.EMClient;
//import com.baidu.mobstat.StatService;
//import com.umeng.commonsdk.UMConfigure;
import com.hyphenate.chat.EMOptions;
import com.hyphenate.push.EMPushConfig;

import com.esign.esignsdk.EsignSdk;
import com.esign.esignsdk.data.AuthEvent;

import org.greenrobot.eventbus.EventBus;
import org.greenrobot.eventbus.Subscribe;

public class MainActivity extends ReactActivity {
    public static ReactContext myContext;
    public static Activity myActivity;
    /// 权限请求码
    final int CODE_PERMISSION = 1;
    /// 去设置请求码
    final int CODE_SETTING = 2;

    String key = "dcef32e2c22b66a141fb703c6c2a17ee";
    String license  = "ZliJyVQX8LQOU0fWst2JPrh+z9DRiRFVF2+Ca1pEyZ4CNPfTFEG11J4vyTFp6zNEK6XgBLjWQOOLRnbpFO/4SkDQrjAmClIuDYiTHxVKxSkeNYBgg6N39OWVVJJ/dZ7eH2/jPSmueQUK9QhrnZK4GqqLF8ULs33xoebZIQaZ52Q+0I+vjh2/AK6rQ8C3y2Q5xjHlh5bIy5fclKW6rPH9hWBPrmSwCReUJOQCvZ2OiKcAtwJ5QRIajKdIa/bhi08FWGMMdqpGPcSIdTrqrZimi7J6TByH7bspDZEce8wZ4vIHVzzRTzyafGXvVascyeM8+2r8QJ6aJxFM7BCZqpG/6bDk+UMIs5ohI7lcLqeKJcS+/9fYged1DmpdfZZPo75fpn31wNL6f//1RV8rCPYe1jydEncJziKlc7xlxdeqY9zIKnMYuZTm4E5I05zDW1oMKVSSrBQsivw6t5We/xKAZAhYNpA9+FSKBsnMaveTJhieo2fdcEZyM9YK8+4uSMhTLU7Pv8tL9E6HE3yyNmNEwqy5TgFz8L1VSWjVQKwsHhzskdtDiXeqTn4kN9xhMvrByeWtBox5f0ojOCOgM95S7D0+LrEAGrI98c2elQ6KD7ymBhBBACA8fvYyhAuagDgBF5RWRAD8s6gqQ2fwOLG5h5y1unjOj2LGDmDndRkcwT8mgPG5HFdoLaQHQojsmffBPdOh3hwTZxoyQq2qk6Kj88AG527bJaSopuejYnFiQJJyUtmH22HX04CmgIXehyLz";

    private String[] permissions = {Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.CALL_PHONE,
            Manifest.permission.CAMERA, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.READ_CONTACTS};


	@Override protected void onCreate(Bundle savedInstanceState) {
	    super.onCreate(savedInstanceState);
        BackgroundLibrary.inject(this);
		SplashScreen.show(this);
        myActivity = this;
        //Log.d("startPlay", "currentThread111= "+Thread.currentThread().getId());
        showUserAgreement();

        EventBus.getDefault().register(this);
        EsignSdk.getInstance().init(key,license);
    }

    /// 初始化第三方,同意了隐私协议后再初始化，防止还未统一就违规收集隐私mac地址和应用列表之类
    public void initThirdSdk(){
        //MobclickAgent.openActivityDurationTrack(false);
    		new Thread(){
    			@Override
    			public void run() {
    				try{
    					Thread.sleep(6000);
    				}catch(Exception e){
    				}
    				try{
    					SplashScreen.hide(MainActivity.this);
    				}catch(Exception e){
    				}
    				try{
    					Thread.sleep(6000);
    				}catch(Exception e){
    				}
    				try{
    					mHandler.sendEmptyMessage(0);
    				}catch(Exception e){
    				}
    			}
    		}.start();
            Intent i_getvalue = getIntent();
            String action = i_getvalue.getAction();
            if(Intent.ACTION_VIEW.equals(action)){
                Uri uri = i_getvalue.getData();
                if(uri != null){
                    String shareCode = uri.getQueryParameter("shareCode");
                    //发送事件,事件名为EventName
                    WritableMap writableMap = new WritableNativeMap();
                    writableMap.putString("shareCode", shareCode);
                    if (shareCode != null && shareCode.length() != 0){
                        sendEvent(myContext,"PageJump",writableMap);
                        //Toast.makeText(MainActivity.this, shareCode, Toast.LENGTH_LONG).show();
                    }
                }
            }
            if ("actionWxOpenApp".equals(action)){
                String messageExt = i_getvalue.getStringExtra("messageExt");
                //发送事件,事件名为EventName
                final WritableMap writableMap = new WritableNativeMap();
                writableMap.putString("messageExt", messageExt);
                //sendEvent(myContext,"PageJumpWxMin",writableMap);
                //Toast.makeText(MainActivity.this, messageExt, Toast.LENGTH_LONG).show();

                Handler handler=new Handler();
                Runnable runnable = new Runnable(){
                    @Override
                    public void run() {
                        sendEvent(myContext,"PageJumpWxMin",writableMap);
                    }
                };
                handler.postDelayed(runnable, 5000);
            }

            //阿里云推送传参过来处理
            String bundleType = i_getvalue.getStringExtra("noticeOpened");
            if(bundleType != null && bundleType.equals("aliyunPush")){
                String pushData = i_getvalue.getStringExtra("data");
                String pushType = i_getvalue.getStringExtra("type");
                String titleData = i_getvalue.getStringExtra("title");
                String bodyType = i_getvalue.getStringExtra("body");
                String openType = i_getvalue.getStringExtra("actionIdentifier");
                //发送事件,事件名为EventName
                final WritableMap extraWritableMap1 = new WritableNativeMap();
                extraWritableMap1.putString("data", pushData);
                extraWritableMap1.putString("type", pushType);
                extraWritableMap1.putString("title", titleData);
                extraWritableMap1.putString("body", bodyType);

                WritableMap params = new WritableNativeMap();
                params.putMap("extras", extraWritableMap1);
                params.putString("actionIdentifier", openType);

                Handler handler1=new Handler();
                Runnable runnable1 = new Runnable(){
                    @Override
                    public void run() {
                        //发送到阿里云监听里面
                        sendEvent(myContext,"aliyunPushReceived",params);
                    }
                };
                handler1.postDelayed(runnable1, 6000);
            }

            //MobclickAgent.setSessionContinueMillis(1000*40);
            NetConnect.getInstance(this);
            RxPermissions rxPermissions = new RxPermissions(this);
            initApplication();

    }

    //从apllication搬过来的
    public void initApplication(){
        //StatService.start(this);
        //StatService.autoTrace(this,true, true);

        //UMConfigure.init(this, UMConfigure.DEVICE_TYPE_PHONE,"762cbd875d3fe20c47e6cccb54664ac5");

        EMOptions options = new EMOptions();
        EMPushConfig.Builder builder = new EMPushConfig.Builder(this);
        //builder.enableHWPush();
        builder.enableVivoPush()
                .enableMiPush("2882303761517900584", "5141790061584")
                .enableOppoPush("ec8a84b69f124ae9a13676f363a4655f",
                        "b96d5ef72ee642b2b0bc0e69dfc8d4e2")
                .enableHWPush();
                //.enableFCM("921300338324");
        options.setPushConfig(builder.build());

        long size = 150L * 1024L * 1024L; // 150 MB
        com.facebook.react.modules.storage.ReactDatabaseSupplier.getInstance(getApplicationContext()).setMaximumSize(size);
        options.setPushConfig(builder.build());

        // 默认添加好友时，是不需要验证的，改成需要验证
        options.setAcceptInvitationAlways(false);
        EMClient.getInstance().init(this, options);
        //在做打包混淆时，关闭debug模式，避免消耗不必要的资源
        Log.d("Process", "EMClient :"+ "init huan xin end ");
        EMClient.getInstance().setDebugMode(true);
       Boolean isHuaWei =false;
        isHuaWei =Build.MANUFACTURER.toLowerCase().contains("HUAWEI") || Build.MANUFACTURER.toLowerCase().contains("huawei") || Build.BRAND.equals("Huawei") || Build.BRAND.equals("HONOR")|| Build.BRAND.equals("honor");
        if(isHuaWei){
            HMSAgent.init(this);
        }

        this.initCloudChannel();
    }


    public void initCloudChannel() {
    		// 创建notificaiton channel
    		this.createNotificationChannel();
    		PushServiceFactory.init(this.getApplicationContext());
    		CloudPushService pushService = PushServiceFactory.getCloudPushService();
    		pushService.setNotificationSmallIcon(R.drawable.ic_launcher);
    	    pushService.register(this.getApplicationContext(), new CommonCallback() {
    		@Override
    		public void onSuccess(String responnse) {
    		        //success
    				Log.i("react CloudPushService", "init CloudPushService success, device id: " + pushService.getDeviceId());
    			}
    			@Override
    			public void onFailed(String code, String message) {
    				// failed
    			}
    		});

            HuaWeiRegister.register(this.getApplicationContext());
            MiPushRegister.register(this.getApplicationContext(), "2882303761517900584", "5141790061584");
            //VivoRegister.register(this.getApplicationContext());
            //OppoRegister.register(this.getApplicationContext(), ":3726394", "b96d5ef72ee642b2b0bc0e69dfc8d4e2");
    		String licenceURL = "http://license.vod2.myqcloud.com/license/v1/68386ef2ae2b39a6ad14bcba4d0db39e/TXLiveSDK.licence"; // 获取到的 licence url
    		String licenceKey = "077b65c298b050aa6a239854deb689a9"; // 获取到的 licence key
    		TXLiveBase.getInstance().setLicence(this, licenceURL, licenceKey);
    	}

    	private void createNotificationChannel() {
    		if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
    			NotificationManager mNotificationManager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    			// 通知渠道的id
    			String id = "weclubbing";
    			// 用户可以看到的通知渠道的名字.
    			CharSequence name = "掌创人生";
    			// 用户可以看到的通知渠道的描述
    			String description = "掌创人生";
    			int importance = NotificationManager.IMPORTANCE_HIGH;
    			NotificationChannel mChannel = new NotificationChannel(id, name, importance);
    			// 配置通知渠道的属性
    			mChannel.setDescription(description);
    			// 设置通知出现时的闪灯（如果 android 设备支持的话）
    			mChannel.enableLights(true);
    			mChannel.setLightColor(Color.RED);
    			// 设置通知出现时的震动（如果 android 设备支持的话）
    			mChannel.enableVibration(true);
    			mChannel.setVibrationPattern(new long[]{100, 200, 300, 400, 500, 400, 300, 200, 400});
    			//最后在notificationmanager中创建该通知渠道
    			mNotificationManager.createNotificationChannel(mChannel);
    		}
    	}

    //定义发送事件的函数,要获取到RN是否初始化完成
    public void sendEvent(ReactContext reactContext, String eventName, @Nullable WritableMap params)
    {
        //判空，不然会导致闪退问题
        if(reactContext != null){
            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit(eventName,params);
        }
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        Intent i_getvalue = getIntent();
        String action = i_getvalue.getAction();
        //Toast.makeText(MainActivity.this, action, Toast.LENGTH_LONG).show();
        if(Intent.ACTION_VIEW.equals(action)){
            Uri uri = i_getvalue.getData();
            if(uri != null){
                String shareCode = uri.getQueryParameter("shareCode");
                //发送事件,事件名为EventName
                WritableMap writableMap = new WritableNativeMap();
                writableMap.putString("shareCode", shareCode);
                sendEvent(myContext,"PageJump",writableMap);
                //Toast.makeText(MainActivity.this, shareCode, Toast.LENGTH_LONG).show();
            }
        }
        if ("actionWxOpenApp".equals(action)){
            String messageExt = i_getvalue.getStringExtra("messageExt");
            //发送事件,事件名为EventName
            WritableMap writableMap = new WritableNativeMap();
            writableMap.putString("messageExt", messageExt);
            sendEvent(myContext,"PageJumpWxMin",writableMap);
            //Toast.makeText(MainActivity.this, messageExt, Toast.LENGTH_LONG).show();
        }


        //阿里云推送传参过来处理
        String bundleType = i_getvalue.getStringExtra("noticeOpened");
        if(bundleType != null && bundleType.equals("aliyunPush")){
            String pushData = i_getvalue.getStringExtra("data");
            String pushType = i_getvalue.getStringExtra("type");
            String titleData = i_getvalue.getStringExtra("title");
            String bodyType = i_getvalue.getStringExtra("body");
            String openType = i_getvalue.getStringExtra("actionIdentifier");
            //发送事件,事件名为EventName
            final WritableMap extraWritableMap1 = new WritableNativeMap();
            extraWritableMap1.putString("data", pushData);
            extraWritableMap1.putString("type", pushType);
            extraWritableMap1.putString("title", titleData);
            extraWritableMap1.putString("body", bodyType);

            WritableMap params = new WritableNativeMap();
            params.putMap("extras", extraWritableMap1);
            params.putString("actionIdentifier", openType);
            sendEvent(myContext,"aliyunPushReceived",params);
        }
    }

    //@Override
    //public Resources getResources() {
        //设置默认字体
    //    Resources res = super.getResources();
    //    Configuration config=new Configuration();
    //    config.setToDefaults();
    //    res.updateConfiguration(config,res.getDisplayMetrics() );
    //    return res;
    //}

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        Intent intent = new Intent("onConfigurationChanged");
        intent.putExtra("newConfig", newConfig);
        this.sendBroadcast(intent);
    }

    /**
     * Returns the name of the main component registered from JavaScript.
     * This is used to schedule rendering of the component.
     */
    @Override
    protected String getMainComponentName() {
        return "weclubbing";
    }
    @Override
    public void onResume() {
        super.onResume();
        //MobclickAgent.onResume(this);

    }
    @Override
    public void onPause() {
        super.onPause();
        //MobclickAgent.onPause(this);
    }


    /**
     event.result内容是json格式
     {key:XXX,res:XXX}
     Key代表业务类型对应的值为：sign,realName,will
     sign:签署 realName:实名 will:意愿
     res代表刷脸结果对应的值：fail,success
     fail:失败 success:成功
     */
    @Subscribe
    public void processResult(AuthEvent event) {
        //添加实名/意愿/签署完成之后的逻辑
        Toast.makeText(this, event.result, Toast.LENGTH_SHORT).show();
        //WritableMap params = new WritableNativeMap();
        //params.putString("actionIdentifier", openType);
        //sendEvent(myContext, "PageJump", writableMap);
    }

    public static void goSign(String url) {
        if (url != null && url.length() > 0) {
            EsignSdk.getInstance().startH5Activity(myActivity, url);
        }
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
            Manifest.permission.REQUEST_INSTALL_PACKAGES,
            Manifest.permission.READ_CONTACTS,//允许读取通讯录
            Manifest.permission.WRITE_CONTACTS,
            Manifest.permission.RECORD_AUDIO
    };

    AlertDialog dialog;

    private static final int PERMISSON_REQUESTCODE = 0;
    /**
     * 检查权限
     */
    private void checkPermissions(String... permissions) {
        List<String> needRequestPermissonList = findDeniedPermissions(permissions);
        if (null != needRequestPermissonList
                && needRequestPermissonList.size() > 0) {
            ActivityCompat.requestPermissions(this,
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
        for (String perm : permissions) {
            if (ContextCompat.checkSelfPermission(this,
                    perm) != PackageManager.PERMISSION_GRANTED
                    || ActivityCompat.shouldShowRequestPermissionRationale(
                    this, perm)) {
                needRequestPermissonList.add(perm);
            }
        }
        return needRequestPermissonList;
    }
    private void getToken() {
        HMSAgent.connect(MainActivity.myActivity, new ConnectHandler() {
            @Override
            public void onConnect(int rst) {
                Log.d("HWHMSPush","1onConnect end");
                HMSAgent.Push.getToken(new GetTokenHandler() {
                    @Override
                    public void onResult(int rst) {
                        Log.d("HWHMSPush","1onResult rst="+rst);
                    }
                });
            }
        });

    }
	
	// Handler 可以接受或者发送消息,从消息队列中提取消息,用户更新UI的操作
    private Handler mHandler = new Handler() {
        @Override
        public void handleMessage(android.os.Message msg) {
			switch (msg.what){
				case 0:
				//MainActivity.this.initCloudChannel();
				break;
				default:
				break;
			}
        }
    };


    View getUserAgreementView(int tag) {
            LayoutInflater inflater = (LayoutInflater) myActivity
                    .getSystemService(Context.LAYOUT_INFLATER_SERVICE);
            View dialogView = inflater.inflate(R.layout.view_user_agreement, null);

            TextView tvTitle = dialogView.findViewById(R.id.user_agreement_tv_title);

            TextView tvContent = dialogView.findViewById(R.id.user_agreement_tv_content);

            if (tag == 0) {

                tvTitle.setText("用户服务协议及隐私政策");

                tvContent.setText("亲爱的用户，感谢您信任并使用掌创人生！为了给您提供更优质的服务，掌创人生将会使用您的个人信息，一切信息仅用于为您提供服务。");

            } else {

                tvTitle.setText("隐私保护提示");

                tvContent.setText("您需要同意《服务协议》和《隐私政策》后才能继续使用掌创人生；\n 若不同意本隐私权政策，我们将无法为您服务。");

            }

            View.OnClickListener listener = new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    String tag = v.getTag().toString();
                    if (tag.equals("0")) {
                        Intent intent = new Intent(MainActivity.this, CustomerWebView.class);
                        startActivity(intent);
                        //Toast.makeText(myActivity, "跳转至服务协议", Toast.LENGTH_SHORT).show();
                    } else {
                        Intent intent = new Intent(MainActivity.this, CustomerWebView.class);
                        startActivity(intent);
                       // Toast.makeText(myActivity, "跳转至隐私政策", Toast.LENGTH_SHORT).show();
                    }
                }
            };

            dialogView.findViewById(R.id.user_agreement_tv_agreement).setOnClickListener(listener);
            dialogView.findViewById(R.id.user_agreement_tv_agreement).setTag("0");
            dialogView.findViewById(R.id.user_agreement_tv_privacy).setOnClickListener(listener);
            dialogView.findViewById(R.id.user_agreement_tv_privacy).setTag("1");

            return dialogView;

        }

        void showUserAgreement() {

             SharedPreferences share = getSharedPreferences("dataAgreee",MODE_PRIVATE);

             int agree = share.getInt("agreeLisense",0);

             if(agree == 0){
                 new AlertDialogs.Builder(myActivity).setContentView(getUserAgreementView(0)).setLeftClick("不同意", new DialogInterface.OnClickListener() {
                                @Override
                                public void onClick(DialogInterface dialog, int which) {
                                    dialog.dismiss();
                                    showTips();
                                }
                            }).setRightClick("同意", new DialogInterface.OnClickListener() {
                                @Override
                                public void onClick(DialogInterface dialog, int which) {
                                    dialog.dismiss();
                                    saveStorage();
                                    //showPermission();
                                    initThirdSdk();
                                }
                            }).build().show();
             }else{
                initThirdSdk();
             }
        }

        void showTips() {

            new AlertDialogs.Builder(myActivity).setContentView(getUserAgreementView(1)).setLeftClick("退出应用", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    dialog.dismiss();
                    finish();
                }
            }).setRightClick("同意", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    dialog.dismiss();
                    saveStorage();
                    initThirdSdk();
                    //showPermission();
                }
            }).build().show();

        }

        void showPermission() {
            LayoutInflater inflater = (LayoutInflater) myActivity
                    .getSystemService(Context.LAYOUT_INFLATER_SERVICE);
            View dialogView = inflater.inflate(R.layout.view_permission, null);

           new AlertDialogs.Builder(myActivity).setContentView(dialogView).setLeftClick("残忍拒绝", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    dialog.dismiss();
                }
            }).setRightClick("立即授权", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    dialog.dismiss();
                    //getPermission();
                    checkPermissions(needPermissions);
                }
            })
            .build().show();

        }

        void toSetting() {

            new AlertDialogs.Builder(myActivity).setMsg("为获取所需权限，请手动去设置确认").setRightClick("去设置", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    Intent intent = new Intent();
                    intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                    Uri uri = Uri.fromParts("package", getPackageName(), null);
                    intent.setData(uri);
                    checkPermissions(needPermissions);
                    //startActivityForResult(intent, CODE_SETTING);
                }
            }).build().show();

        }

        void getPermission() {

            List<String> tempList = new ArrayList<>();

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                for (String permission : permissions) {

                    int res = ContextCompat.checkSelfPermission(getApplicationContext(), permission);

                    if (res != PackageManager.PERMISSION_GRANTED) {
                        tempList.add(permission);
                    }

                }
                startRequestPermission(permissions);
            }
        }

        private void startRequestPermission(String[] p) {
            ActivityCompat.requestPermissions(this, p, CODE_PERMISSION);
        }

        private void saveStorage(){
            SharedPreferences share = getSharedPreferences("dataAgreee",MODE_PRIVATE);
            SharedPreferences.Editor editor = share.edit();
            editor.putInt("agreeLisense", 1);
            editor.commit();
        }
}
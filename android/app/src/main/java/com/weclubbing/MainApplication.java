package com.weclubbing;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.util.Log;

//import com.baidu.mobstat.StatService;
import com.facebook.react.ReactApplication;
import com.bolan9999.SpringScrollViewPackage;
//import com.example.aliyunplayview.RNAliyunPlayerPackage;
import com.huawei.android.hms.agent.HMSAgent;
import com.hyphenate.chat.EMClient;
import com.hyphenate.chat.EMOptions;
import com.hyphenate.push.EMPushConfig;
import com.learnium.RNDeviceInfo.RNDeviceInfo;
import fr.greweb.reactnativeviewshot.RNViewShotPackage;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.shell.MainReactPackage;
import com.facebook.soloader.SoLoader;

import com.rnfs.RNFSPackage;
import com.tencent.rtmp.TXLiveBase;
import com.theweflex.react.WeChatPackage;
import com.brentvatne.react.ReactVideoPackage ;
import com.RNFetchBlob.RNFetchBlobPackage;
import com.lwansbrough.RCTCamera.RCTCameraPackage;
//import com.umeng.commonsdk.UMConfigure;
import com.yunpeng.alipay.AlipayPackage;
import com.reactlibrary.RNMediaPickerPackage;
import org.devio.rn.splashscreen.SplashScreenReactPackage;
import com.keyee.datetime.*;
import com.beefe.picker.*;
import org.wonday.aliyun.push.AliyunPushPackage;

import com.alibaba.sdk.android.push.CloudPushService;
import com.alibaba.sdk.android.push.CommonCallback;
import com.alibaba.sdk.android.push.noonesdk.PushServiceFactory;
import com.alibaba.sdk.android.push.register.HuaWeiRegister;
//import com.alibaba.sdk.android.push.huawei.HuaWeiRegister;
import com.alibaba.sdk.android.push.register.MiPushRegister;
//import com.alibaba.sdk.android.push.register.VivoRegister;
//import com.alibaba.sdk.android.push.register.OppoRegister;

import com.dskj.dscj.aliyunoss.aliyunossPackage;
import com.marcshilling.idletimer.IdleTimerPackage;
import com.BV.LinearGradient.LinearGradientPackage;
//import org.lovebing.reactnative.baidumap.BaiduMapPackage;
import com.vicpalm.reactnative.qqmap.QQMapPackage;
import com.dylanvann.fastimage.FastImageViewPackage;
import cn.jystudio.local.barcode.recognizer.LocalBarcodeRecognizerPackage;
//import io.sentry.RNSentryPackage;
import com.horcrux.svg.SvgPackage;
import com.github.yamill.orientation.OrientationPackage;
import com.rt2zz.reactnativecontacts.ReactNativeContacts;
import java.util.Arrays;
import java.util.List;
import com.rnim.rn.audio.ReactNativeAudioPackage;
import com.zmxv.RNSound.RNSoundPackage;
import com.avishayil.rnrestart.ReactNativeRestartPackage;
import com.cmcewen.blurview.BlurViewPackage;

public class MainApplication extends Application implements ReactApplication {

	private final ReactNativeHost mReactNativeHost = new ReactNativeHost(this) {
    
		@Override
		public boolean getUseDeveloperSupport() {
		  return BuildConfig.DEBUG;
		}

		@Override
		protected List<ReactPackage> getPackages() {
			return Arrays.<ReactPackage>asList(
				new MainReactPackage(),
                new SpringScrollViewPackage(),
				//new RNAliyunPlayerPackage(),
           	    new RNDeviceInfo(),
                new RNViewShotPackage(),
				new SplashScreenReactPackage(),
				new AppUtilsReactPackage(),
				new RNMediaPickerPackage(),
				new QQMapPackage(getApplicationContext()),
				new RCTDateTimePickerPackage(),
				new RCTCameraPackage(),
				new AlipayPackage(),
				new RNFetchBlobPackage(),
				new ReactVideoPackage(),
				new WeChatPackage(),
				new AliyunPushPackage(),
				new aliyunossPackage(),
				new OpenNativePackage(),
				new PickerViewPackage(),
				new CustomPackage(),
				new FastImageViewPackage(),
				new OrientationPackage(),
				new ReactNativeContacts(),
				new LocalBarcodeRecognizerPackage(),
				new RNSoundPackage(),
				new IdleTimerPackage(),
				new NotificationsUtilsPackage(),
				new LinearGradientPackage(),
				new ReactNativeAudioPackage(),
				new RNFSPackage(),
				//new RNSentryPackage(),
				new ILivePackage(),
				new SvgPackage(),
				new ReactNativeRestartPackage(),
				new ReactWebViewPackage(),
                new BlurViewPackage()
			);
		}

		@Override
		protected String getJSMainModuleName() {
			return "index";
		}
	};

	@Override
	public ReactNativeHost getReactNativeHost() {
		return mReactNativeHost;
	}

	@Override
	public void onCreate() {
		super.onCreate();
		SoLoader.init(this, /* native exopackage */ false);
		//UMConfigure.preInit();
		//this.initCloudChannel();
		//StatService.autoTrace(this,true, true);
		//UMConfigure.init(this, UMConfigure.DEVICE_TYPE_PHONE,"762cbd875d3fe20c47e6cccb54664ac5");
		//Log.d("Process", "EMClient :"+ "init huan xin ");
		//EMOptions options = new EMOptions();
		//EMPushConfig.Builder builder = new EMPushConfig.Builder(this);
		//builder.enableVivoPush()
		//		.enableMiPush("2882303761517900584", "5141790061584")
		//		.enableOppoPush("ec8a84b69f124ae9a13676f363a4655f",
		//				"b96d5ef72ee642b2b0bc0e69dfc8d4e2")
		//		.enableHWPush();
		//		//.enableFCM("921300338324");
		//options.setPushConfig(builder.build());

		//long size = 150L * 1024L * 1024L; // 150 MB
		//com.facebook.react.modules.storage.ReactDatabaseSupplier.getInstance(getApplicationContext()).setMaximumSize(size);
		//options.setPushConfig(builder.build());

		//// 默认添加好友时，是不需要验证的，改成需要验证
		//options.setAcceptInvitationAlways(false);
		//EMClient.getInstance().init(this, options);
		////在做打包混淆时，关闭debug模式，避免消耗不必要的资源
		//Log.d("Process", "EMClient :"+ "init huan xin end ");
		//EMClient.getInstance().setDebugMode(true);
      //Boolean isHuaWei =false;
       // isHuaWei =Build.MANUFACTURER.toLowerCase().contains("HUAWEI") || Build.MANUFACTURER.toLowerCase().contains("huawei") || Build.BRAND.equals("Huawei") || Build.BRAND.equals("HONOR")|| Build.BRAND.equals("honor");
		//if(isHuaWei){
		//	HMSAgent.init(this);
		//}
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
}

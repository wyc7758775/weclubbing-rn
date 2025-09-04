package com.weclubbing;

import android.app.ActionBar;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.uimanager.events.RCTEventEmitter;
import com.tencent.rtmp.ITXLivePlayListener;
import com.tencent.rtmp.ITXLivePushListener;
import com.tencent.rtmp.TXLiveConstants;
import com.tencent.rtmp.TXLivePlayConfig;
import com.tencent.rtmp.TXLivePlayer;
import com.tencent.rtmp.TXLivePushConfig;
import com.tencent.rtmp.TXLivePusher;
import com.tencent.rtmp.ui.TXCloudVideoView;

import java.io.UnsupportedEncodingException;

import static com.tencent.rtmp.TXLiveConstants.PAUSE_FLAG_PAUSE_AUDIO;
import static com.tencent.rtmp.TXLiveConstants.PAUSE_FLAG_PAUSE_VIDEO;

/**
 * Created by mac on 2019/12/30.
 */

public class LivePlayManage {
    private Context mContext = null;
    private static LivePlayManage mLivePlayManage = null;
    private TXLivePusher mTXLivePusher = null;
    private IPlayLayout mIPlayLayout = null;
    private TXLivePushConfig mLivePushConfig = null;
    private TXCloudVideoView mTXCloudVideoView = null;
    private LivePlayNativeModule mLivePlayNativeModule;

    public static final int VIDEO_QUALITY_STANDARD_DEFINITION = 1;//标清
    public static final int VIDEO_QUALITY_HIGH_DEFINITION = 2;    //高清
    public static final int VIDEO_QUALITY_SUPER_DEFINITION = 3;   //超高清

    private int preViewStatus = 0; //0 is stop ,1 is starting
    private int pauseStatus = 0;
    private String pushUrl = null;
    private Handler mHandler = null;
    private int mQuality = VIDEO_QUALITY_HIGH_DEFINITION;

    private TXLivePlayer mLivePlayer = null;
    private int mLivePlayerStatus = 0;
    private TXLivePlayConfig mPlayConfig = null;
    private IPlayLayout IPushLayout = null;
    private IPlayLayout IPushLayout2 = null;
    public static LivePlayManage getInstance(Context context) {
        if(mLivePlayManage == null){
            mLivePlayManage = new LivePlayManage();
            mLivePlayManage.init(context);
        }
        return mLivePlayManage;
    }

    private void init(Context context)
    {
        mContext = context;
        Thread thread=new Thread(runnable1);
        thread.start();

    }


    Runnable runnable1 = new Runnable() {
        @Override
        public void run() {
            Looper.prepare();
            mHandler = new Handler() {
                @Override
                public void handleMessage(Message msg) {
                    super.handleMessage(msg);
                    //处理消息
                    if(msg.what == 1){
                        if(preViewStatus == 2){
                            Log.d("hyz","handleMessage msg.what == 1");
                            startCameraPreview(null);
                        }

                    }else if(msg.what == 2){
                        Log.d("hyz","handleMessage msg.what == 2 ");
                        if(pushUrl != null){
                            startPush(pushUrl);
                        }
                    }
                }
            };
            Looper.loop();
        }
    };



    /*private Handler mHandler = new Handler(new Handler.Callback() {
        @Override
        public boolean handleMessage(Message msg) {
            //处理消息
            if(msg.what == 1){
                if(preViewStatus == 2){
                    Log.d("hyz","handleMessage msg.what == 1");
                    startCameraPreview(null);
                }

            }else if(msg.what == 2){
                Log.d("hyz","handleMessage msg.what == 2 ");
                if(pushUrl != null){
                    startPush(pushUrl);
                }
            }

            return false;
        }
    });*/

    public void setIPlayLayout(IPlayLayout iPlayLayout){
        //Log.d("setIPlayLayout","setIPlayLayout ");
        //if(mIPlayLayout == null){
            mIPlayLayout = iPlayLayout;
        //}


    }

    public void setIPushLayout(IPlayLayout iPlayLayout){
        //Log.d("setIPlayLayout","setIPlayLayout ");
        //if(IPushLayout == null){
            IPushLayout = iPlayLayout;
            IPushLayout2 = iPlayLayout;
        //}
        if(preViewStatus == 2){
            startCameraPreview(null);
        }
    }

    public void setLivePlayNativeModule(LivePlayNativeModule livePlayNativeModule){
        //Log.d("setIPlayLayout","setIPlayLayout ");
        mLivePlayNativeModule = livePlayNativeModule;

    }



    public int startCameraPreview(IPlayLayout iPlayLayout){
        Log.d("hyz","startCameraPreview ");
        if(IPushLayout == null){
            if(iPlayLayout != null){
                IPushLayout = iPlayLayout;
            }else{
                preViewStatus = 2;
                Log.d("hyz","startCameraPreview mIPlayLayout == null");
                return 0;
            }
        }

        if(IPushLayout == null){
            Log.e("hyz","mIPlayLayout2 == null");
            return -1;
        }
        if(preViewStatus == 1){
            Log.e("hyz","preViewStatus == 1");
            return 0;
        }
        if(mTXLivePusher == null){
            Log.e("hyz","startCameraPreview mTXLivePusher == null");
            mLivePushConfig  = new TXLivePushConfig();
            mTXLivePusher = new TXLivePusher(mContext);

            Bitmap bitmap = BitmapFactory.decodeResource(mContext.getResources(), R.drawable.yonghu_bg_suspend1);
            mLivePushConfig.setPauseImg(bitmap);
            mLivePushConfig.setPauseImg(300, 5);
            mLivePushConfig.setHardwareAcceleration(TXLiveConstants.ENCODE_VIDEO_SOFTWARE);

            //表示仅暂停视频采集，不暂停音频采集
            //mLivePushConfig.setPauseFlag(PAUSE_FLAG_PAUSE_VIDEO);
            //表示同时暂停视频和音频采集
            mLivePushConfig.setPauseFlag(PAUSE_FLAG_PAUSE_VIDEO|PAUSE_FLAG_PAUSE_AUDIO);
            //mLivePusher.setConfig(mLivePushConfig);
            mTXLivePusher.setConfig(mLivePushConfig);
            setPushListener();
        }

        IPushLayout.removeAllViews();
        //LayoutInflater layoutInflater = LayoutInflater.from(mContext);
        //View layout = layoutInflater.inflate(R.layout.activity_camera_pusher, null);

        //LayoutInflater layoutInflater = LayoutInflater.from(mContext);
        //View layout1 = layoutInflater.inflate(R.layout.tx_view, null);
        //mTXCloudVideoView = (TXCloudVideoView)layout1.findViewById(R.id.pusher_tx_cloud_view);


        //mIPlayLayout.addView(mTXCloudVideoView);

        //mTXCloudVideoView = (TXCloudVideoView)mIPlayLayout.findViewWithTag("tx_cloud_video_view_tag");

        LayoutInflater layoutInflater = LayoutInflater.from(mContext);
        View layout1 = layoutInflater.inflate(R.layout.tx_view, null);


        mTXCloudVideoView = (TXCloudVideoView)layout1.findViewById(R.id.pusher_tx_cloud_view);
        IPushLayout.addView(mTXCloudVideoView);
        //mTXCloudVideoView.setVisibility(View.VISIBLE);
        mTXLivePusher.startCameraPreview(mTXCloudVideoView);
        preViewStatus = 1;
        Log.d("hyz","startCameraPreview end");
        IPushLayout.postInvalidate();
        mTXCloudVideoView.postInvalidate();
        return 0;
    }

    public int stopCameraPreview(boolean bool){
        Log.d("hyz","stopCameraPreview bool == "+bool);
        if(IPushLayout == null){
            Log.e("hyz","IPushLayout == null");
            preViewStatus = 0;
            if(mTXLivePusher != null){
                mTXLivePusher.stopCameraPreview(bool);
            }
            if(mTXCloudVideoView != null){
                mTXCloudVideoView.onDestroy();
                mTXCloudVideoView = null;
            }
            return -1;
        }
        if(preViewStatus == 0){
            Log.e("hyz","stopCameraPreview preViewStatus == 0");
            return 0;
        }
        if(mTXLivePusher != null){
            mTXLivePusher.stopCameraPreview(bool);
        }
        if(mTXCloudVideoView != null){
			mTXCloudVideoView.onDestroy();
			mTXCloudVideoView = null;
		}

        preViewStatus = 0;
        Log.d("hyz","stopCameraPreview end");
        return 0;
    }

    public int startPush(String url){
        Log.d("hyz","startPush urlxzxc == "+url);
        if(url == null || url == ""){
            Log.e("hyz","url == null");
            return -1;
        }
        pushUrl = url;
        if(preViewStatus == 0){
            Log.e("hyz","startPush preViewStatus == 0");
            startCameraPreview(IPushLayout2);
        }else{
            if(mTXLivePusher == null){
                Log.e("hyz","startPush mTXLivePusher == null");
                return -1;
            }

            if(IPushLayout == null){
                 Log.e("hyz","startPush IPushLayout == null");
                 return -1;
            }

            if(mTXCloudVideoView == null){
                 Log.e("hyz","startPush mTXCloudVideoView == null");
                 return -1;
            }

            boolean b = mTXLivePusher.isPushing();
            if(b){
                Log.d("hyz","isPushing now ");
                //return 0;
            }
            if(preViewStatus == 0){
                Log.e("hyz","preViewStatus == 0");
                return -1;
            }

            //String pushUrl = LiveTool.getPushUrl(roomId);
            int ret = mTXLivePusher.startPusher(url.trim());
            if (ret == -5) {
                Log.e("hyz", "startRTMPPush: license 校验失败");
                return ret;
            }

            IPushLayout.postInvalidate();
            mTXCloudVideoView.postInvalidate();
            Log.d("hyz","startPusher ret= "+ret);
        }
        return 0;
    }

    public int stopPush(){
        if(mTXLivePusher == null){
            Log.e("hyz", "stopPush mTXLivePusher == null");
            preViewStatus = 0;
            return -1;
        }

        if(pauseStatus == 1){
            mTXLivePusher.resumePusher();
            pauseStatus = 0;
        }
        pushUrl = null;
        boolean b = mTXLivePusher.isPushing();
        if(b){
            mTXLivePusher.stopPusher();
        }else{
            Log.e("hyz", "stopPush mTXLivePusher.isPushing is false");
            //preViewStatus = 0;
        }
        stopCameraPreview(true);
        mTXLivePusher = null;
        preViewStatus = 0;
        pushUrl = null;
        IPushLayout = null;
        return 0;
    }

    public int pausePusher(){
        if(mTXLivePusher == null){
            return -1;
        }
        if(pauseStatus == 1){
            return 0;
        }
        boolean b = mTXLivePusher.isPushing();
        if(b){
            mTXLivePusher.pausePusher();
            pauseStatus = 1;
        }
        return 0;
    }

    public int setBeautyFilter(int style, int beautyLevel, int whiteningLevel, int ruddyLevel){
        if(mTXLivePusher == null){
            return -1;
        }

        Log.d("hyz", "style="+style);
        Log.d("hyz", "beautyLevel="+beautyLevel);
        Log.d("hyz", "whiteningLevel="+whiteningLevel);
        Log.d("hyz", "ruddyLevel="+ruddyLevel);
        mTXLivePusher.setBeautyFilter(style,beautyLevel,whiteningLevel,ruddyLevel);
        return 0;
    }

    public int pushOrientationChange(boolean isPortrait) {
        Log.d("hyz", "isPortrait="+isPortrait);
        int rederRotation = 0;
        if(mTXLivePusher == null){
            return -1;
        }
        if (isPortrait) {
            mLivePushConfig.setHomeOrientation(TXLiveConstants.VIDEO_ANGLE_HOME_DOWN);
            rederRotation = TXLiveConstants.RENDER_ROTATION_PORTRAIT;//0
        } else {
            mLivePushConfig.setHomeOrientation(TXLiveConstants.VIDEO_ANGLE_HOME_RIGHT);
            mTXLivePusher.setConfig(mLivePushConfig);
            // 因为采集旋转了，为了保证本地渲染是正的，则设置渲染角度为90度。
            //mTXLivePusher.setRenderRotation(180);
            rederRotation = TXLiveConstants.RENDER_ROTATION_PORTRAIT;//0
        }
        //boolean b = mTXLivePusher.isPushing();
        //if(b){
            mTXLivePusher.setConfig(mLivePushConfig);
            mTXLivePusher.setRenderRotation(rederRotation);
        //}
        return 0;
    }

    public int resumePusher(){
        if(mTXLivePusher == null){
            return -1;
        }
        if(pauseStatus == 0){
            return 0;
        }

        mTXLivePusher.resumePusher();
        pauseStatus = 0;
        return 0;
    }

    public int setVideoQuality(int quality, boolean adjustBitrate){
        if(mTXLivePusher == null){
            return -1;
        }
        boolean adjustResolution = false;
        mTXLivePusher.setVideoQuality(quality,adjustBitrate,adjustResolution);
        return 0;
    }

    public int switchCamera(){
        if(mTXLivePusher == null){
            return -1;
        }
        mTXLivePusher.switchCamera();
        return 0;
    }

    public int setMute(boolean b){
       if(mTXLivePusher == null){
           return -1;
       }
       mTXLivePusher.setMute(b);
       return 0;
    }

    public int switchStream(String url){
        if(mLivePlayer == null){
            Log.e("hyz", "switchStream mLivePlayer == null");
            return -1;
        }
        int ret = mLivePlayer.switchStream(url);
        Log.d("hyz", "switchStream ret =="+ret);
        return ret;
    }
    public int startPlay(String url,int type){
        Log.d("hyz","startPlay url123="+url);
        if(mLivePlayer == null){
            mPlayConfig = new TXLivePlayConfig();
            mPlayConfig.setAutoAdjustCacheTime(true);
            mPlayConfig.setMinAutoAdjustCacheTime(1);
            mPlayConfig.setMaxAutoAdjustCacheTime(6);
            mLivePlayer = new TXLivePlayer(mContext);
            mPlayConfig.setEnableMessage(true);
            mLivePlayer.setConfig(mPlayConfig);
            //mLivePlayer.setRenderMode(TXLiveConstants.RENDER_MODE_ADJUST_RESOLUTION);
            setPlayListener();

        }
        if(mLivePlayerStatus == 1){
            return 0;
        }

        if(mIPlayLayout == null){
            Log.d("hyz","startPlay mIPlayLayout == null");
            //return -1;
            int i = 0;
            while (true){
                i++;
                try{
                    Thread.sleep(30);
                    if(mIPlayLayout != null){
                        break;
                    }
                    Log.d("hyz","startPlay startPlay == null sleep");
                }catch (Exception e){

                }
                if(i >= 50){
                    break;
                }
            }
        }
        if(mIPlayLayout == null){
            Log.e("hyz","startPlay mIPlayLayout == null");
            return -1;
        }

        LayoutInflater layoutInflater = LayoutInflater.from(mContext);
        View layout1 = layoutInflater.inflate(R.layout.tx_view, null);
        mTXCloudVideoView = (TXCloudVideoView)layout1.findViewById(R.id.pusher_tx_cloud_view);
        mIPlayLayout.addView(mTXCloudVideoView);
        mLivePlayer.setPlayerView(mTXCloudVideoView);
        //mLivePlayer.setRenderMode(TXLiveConstants.RENDER_MODE_FULL_FILL_SCREEN);
        int ret = 0;
        if(type == 0){
            ret = mLivePlayer.startPlay(url, TXLivePlayer.PLAY_TYPE_LIVE_RTMP);
        }else if(type == 1){
            ret = mLivePlayer.startPlay(url, TXLivePlayer.PLAY_TYPE_LIVE_FLV);
        }else if(type == 2){
            ret = mLivePlayer.startPlay(url, TXLivePlayer.PLAY_TYPE_VOD_MP4);
        }else{
            ret = mLivePlayer.startPlay(url, TXLivePlayer.PLAY_TYPE_LIVE_FLV);
        }
        mLivePlayer.setRenderMode(TXLiveConstants.RENDER_MODE_ADJUST_RESOLUTION);
        mLivePlayerStatus = 1;
        return ret;
    }

    public int pausePlay(){
        if(mLivePlayer == null){
            Log.e("hyz", "pausePlay mLivePlayer == null");
            return -1;
        }
        if(mLivePlayerStatus == 0){
            Log.e("hyz", "pausePlay mLivePlayerStatus == 0");
            return -1;
        }
        mLivePlayer.pause();

        return 0;
    }
    public int resumePlay(){
        if(mLivePlayer == null){
            Log.e("hyz", "resumePlay mLivePlayer == null");
            return -1;
        }
        if(mLivePlayerStatus == 0){
            Log.e("hyz", "resumePlay mLivePlayerStatus == 0");
            return -1;
        }
        mLivePlayer.resume();
        return 0;
    }

    // public int setMute(boolean b){
    //     if(mLivePlayer == null){
    //         Log.e("hyz", "setMute mLivePlayer == null");
    //         return -1;
    //     }
    //     if(mLivePlayerStatus == 0){
    //         Log.e("hyz", "setMute mLivePlayerStatus == 0");
    //         return -1;
    //     }
    //     mLivePlayer.setMute(b);
    //     return 0;
    // }





    public int stopPlay(boolean bool){
        Log.d("hyz","stopPlay bool="+bool);
        if(mLivePlayer == null){
            Log.e("hyz", "stopPlay mLivePlayer == null");
            return -1;
        }
        if(mLivePlayerStatus == 0){
            Log.e("hyz", "stopPlay mLivePlayerStatus == 0");
            return -1;
        }
        mLivePlayer.stopPlay(bool);
        //mLivePlayer = null;
        mTXCloudVideoView.onDestroy();
        mIPlayLayout.removeAllViews();
        mTXCloudVideoView = null;
        mLivePlayerStatus = 0;
        return 0;
    }
    private void setPlayListener(){
        if(mLivePlayer == null){
            return;
        }
        mLivePlayer.setPlayListener(new ITXLivePlayListener() {
            @Override
            public void onPlayEvent(int event, Bundle param) {
                Log.d("hyz", "onPlayEvent event== "+event);
                WritableMap map = Arguments.createMap();
                if (event == TXLiveConstants.PLAY_ERR_NET_DISCONNECT) {
                    //roomListenerCallback.onDebugLog("[AnswerRoom] 拉流失败：网络断开");
                    //roomListenerCallback.onError(-1, "网络断开，拉流失败");
                    map.putInt("playStatus",10);
                    mLivePlayNativeModule.javaToJs("onPlayEvent",map);
                }else if(event == TXLiveConstants.PLAY_EVT_CONNECT_SUCC) {//视频播放进入缓冲状态，缓冲结束之后会有 PLAY_BEGIN 事件
                    map.putInt("playStatus",1);
                    mLivePlayNativeModule.javaToJs("onPlayEvent",map);
                }else if(event == TXLiveConstants.PLAY_EVT_PLAY_LOADING){//视频播放进入缓冲状态，缓冲结束之后会有 PLAY_BEGIN 事件
                   // map.putInt("playStatus",event);
                    //mLivePlayNativeModule.javaToJs("LivePlayEvent",map);
                }else if(event == TXLiveConstants.PLAY_EVT_PLAY_BEGIN){//视频播放开始，如果您自己做 loading，会需要它PLAY_EVT_PLAY_LOADING
                    //map.putInt("playStatus",1);
                    //mLivePlayNativeModule.javaToJs("onPlayEvent",map);
                }else if(event == TXLiveConstants.PLAY_EVT_PLAY_END){//播放结束，HTTP-FLV 的直播流是不抛这个事件的
                    map.putInt("playStatus",event);
                    mLivePlayNativeModule.javaToJs("onPlayEvent",map);
                }
                else if (event == TXLiveConstants.PLAY_EVT_GET_MESSAGE) {
                    String msg = null;
                    try {
                        //msg = new String(param.getByteArray(TXLiveConstants.EVT_GET_MSG), "UTF-8");
                        //roomListenerCallback.onRecvAnswerMsg(msg);
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            }
            @Override
            public void onNetStatus(Bundle status) {
                if(status != null){
                    //Log.d("hyz", "onNetStatus Bundle== "+status.toString());
                }
                WritableMap map = Arguments.createMap();
                map.putString("onNetStatus",status.toString());
                mLivePlayNativeModule.javaToJs("onPushEvent",map);
            }
        });
    }

    private void setPushListener(){
        mTXLivePusher.setPushListener(new ITXLivePushListener(){
            public void onPushEvent(int var1, Bundle var2){
                Log.d("hyz", "onPushEvent var1== "+var1);
                Log.d("hyz", "onPushEvent var2== "+var2.toString());
                WritableMap map = Arguments.createMap();
                if(var1 == TXLiveConstants.PUSH_EVT_PUSH_BEGIN){
                    map.putInt("status",1);
                    mLivePlayNativeModule.javaToJs("onPushEvent",map);
                }else if(var1 == TXLiveConstants.PUSH_EVT_OPEN_CAMERA_SUCC){
                    preViewStatus = 1;
                    if(pushUrl != null){
                        //Message msg = mHandler.obtainMessage();
                        //msg.what = 2;
                        //mHandler.sendMessage(msg);
                        startPush(pushUrl);
                    }else{
                        Log.e("hyz", "PUSH_EVT_OPEN_CAMERA_SUCC pushUrl == null ");
                    }

                }else if(var1 == TXLiveConstants.PUSH_ERR_NET_DISCONNECT
                        || var1 == TXLiveConstants.PUSH_ERR_INVALID_ADDRESS
                        || var1 == TXLiveConstants.PUSH_ERR_OPEN_CAMERA_FAIL
                        || var1 == TXLiveConstants.PUSH_ERR_OPEN_MIC_FAIL){
                    //map.putInt("status",-1307);
                    map.putInt("status",10);
                    Log.e("hyz", "onPushEvent erro var1="+var1);
                    mLivePlayNativeModule.javaToJs("onPushEvent",map);
                }

            }

            public void onNetStatus(Bundle var1){
                //Log.d("hyz", "onNetStatus var1== "+var1.toString());
                int AUDIO_BITRATE = var1.getInt("AUDIO_BITRATE");
                int VIDEO_BITRATE = var1.getInt("VIDEO_BITRATE");
                int NET_SPEED = var1.getInt("NET_SPEED");
                if(NET_SPEED < AUDIO_BITRATE + VIDEO_BITRATE){
                    WritableMap map = Arguments.createMap();
                    map.putInt("status",14);
                    mLivePlayNativeModule.javaToJs("onNetStatusEventPush",map);
                }

//                map.putInt("AUDIO_BITRATE",var1.getInt("AUDIO_BITRATE"));
//                map.putInt("VIDEO_BITRATE",var1.getInt("VIDEO_BITRATE"));
//                map.putInt("NET_SPEED",var1.getInt("NET_SPEED"));
//                map.putString("CPU_USAGE",var1.getString("CPU_USAGE"));

            }
        });

    }

}

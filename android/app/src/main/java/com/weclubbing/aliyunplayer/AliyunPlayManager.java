package com.weclubbing.aliyunplayer;


import com.aliyun.player.AliPlayer;
import com.aliyun.player.AliPlayerFactory;
import com.aliyun.player.IPlayer;
import com.aliyun.player.source.UrlSource;
import com.aliyun.player.bean.ErrorInfo;
import com.aliyun.player.bean.InfoBean;
import com.aliyun.player.nativeclass.CacheConfig;
import android.view.SurfaceView;

import android.content.Context;
import android.os.Handler;
import android.os.Message;
import android.util.Log;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.common.MapBuilder;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;
import com.facebook.react.uimanager.events.RCTEventEmitter;
import java.lang.ref.WeakReference;
import java.util.HashMap;
import java.util.Map;
import javax.annotation.Nullable;

//阿里云播放器
public class AliyunPlayManager extends SimpleViewManager<AliyunPlayerView> {
    private static final String TAG = "AliyunPlayManager";
    public static final String REACT_CLASS = "AliyunPlay";
    private static final String PLAYING_CALLBACK = "onPlayingCallback";
    private static final String EVENT_CALLBACK = "onEventCallback";

    private static final int VIDEO_PAUSE = 1;
    private static final int VIDEO_RESUME = 2;
    private static final int VIDEO_STOP = 3;
    private static final int VIDEO_SEEKTOTIME = 4;
    private static final int VIDEO_REPLAY = 5;
    private static final int VIDEO_RELOAD = 6;

    private static final int VIDEO_PLAYING_PREPARED = 1001;
    private static final int VIDEO_PLAYING_RENDER = 1002;
     private static final int VIDEO_PLAYING_COMPLETE = 1003;
    private static final int VIDEO_PLAYING_SEEK = 1004;

    /**
     * 真正的播放器实例对象
     */
    private AliPlayer mAliPlayer;
    private AliyunPlayerView mAliyunPlayerView;
    //视频渲染view
    private SurfaceView mSurfaceView;
    // 事件发送者
    private RCTEventEmitter mEventEmitter;

    @Override
    public String getName() {
        return REACT_CLASS;
    }

    @Override
    protected AliyunPlayerView createViewInstance(ThemedReactContext context) {
        Log.e("TAG", "组件创建了");
        mEventEmitter = context.getJSModule(RCTEventEmitter.class);

        mAliPlayer = AliPlayerFactory.createAliPlayer(context.getApplicationContext());
        AliyunPlayerView view = new AliyunPlayerView(context);
        mAliyunPlayerView = view;
        mSurfaceView = new SurfaceView(context);
        view.addView(mSurfaceView);
        mAliPlayer.setDisplay(mSurfaceView.getHolder());
        mAliPlayer.setAutoPlay(true);
        mAliPlayer.setScaleMode(IPlayer.ScaleMode.SCALE_ASPECT_FIT);

        CacheConfig cacheConfig = new CacheConfig();
        //开启缓存功能
        cacheConfig.mEnable = true;
         //能够缓存的单个文件最大时长。超过此长度则不缓存
        cacheConfig.mMaxDurationS =100;
        //缓存目录的位置
        cacheConfig.mDir = "缓存的文件目录";
         //缓存目录的最大大小。超过此大小，将会删除最旧的缓存文件
        cacheConfig.mMaxSizeMB = 500;
        //设置缓存配置给到播放器
        mAliPlayer.setCacheConfig(cacheConfig);

        mSurfaceView.getHolder().addCallback(new SurfaceHolder.Callback() {
           @Override
           public void surfaceCreated(SurfaceHolder holder) {
            Log.e(TAG, "surfaceCreated");
            if(mAliPlayer != null){
                mAliPlayer.setDisplay(holder);
            }

           }
           @Override
           public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
            Log.e(TAG, "surfaceChanged");
            if(mAliPlayer != null){
                mAliPlayer.redraw();
            }

           }
           @Override
           public void surfaceDestroyed(SurfaceHolder holder) {
            Log.e(TAG, "surfaceDestroyed");
            if(mAliPlayer != null){
                mAliPlayer.setDisplay(null);
            }

           }
        });

        return view;
    }

    /**
     * 准备视频(异步)
     */
    @ReactProp(name = "prepareAsyncParams")
    public void setPrepareAsyncParams(AliyunPlayerView view, ReadableMap options) {
        String type = options.getString("type");
        Log.e(TAG, "prepareAsync" + type);
        switch (type) {
			case "url":
			    String url = options.getString("url");
                UrlSource urlSource = new UrlSource();
                urlSource.setUri(url);
                Log.e(TAG, "url" + url);
                if (mAliyunPlayerView != null) {
                    Log.e(TAG, "setDataSource" + url);
                    if(mAliPlayer != null){
                        mAliPlayer.setDataSource(urlSource);
                                        //准备播放
                        mAliPlayer.prepare();
                    }

                }
				break;
            default:
                Log.e(TAG, "prepareAsync" + type);
                break;
        }
    }


    @Override
    protected void addEventEmitters(ThemedReactContext reactContext, AliyunPlayerView view) {
        this.onListener(reactContext, view);
    }

    /**
     * 播放器监听事件
     *
     * @param reactContext
     * @param view
     */
    private void onListener(final ThemedReactContext reactContext, AliyunPlayerView view) {
        mAliPlayer.setOnCompletionListener(new IPlayer.OnCompletionListener() {
            @Override
            public void onCompletion() {
                //播放完成事件
                WritableMap body = Arguments.createMap();
                body.putInt("event", VIDEO_PLAYING_COMPLETE);
                Log.e("TAG", "视频播放完成" + VIDEO_PLAYING_COMPLETE);
                mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), EVENT_CALLBACK, body);
            }
        });
        mAliPlayer.setOnErrorListener(new IPlayer.OnErrorListener() {
            @Override
            public void onError(ErrorInfo errorInfo) {
                //出错事件
            }
        });
        mAliPlayer.setOnPreparedListener(new IPlayer.OnPreparedListener() {
            @Override
            public void onPrepared() {
                //准备成功事件
                WritableMap body = Arguments.createMap();
                body.putInt("event", VIDEO_PLAYING_PREPARED);
                mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), EVENT_CALLBACK, body);
            }
        });

        mAliPlayer.setOnVideoSizeChangedListener(new IPlayer.OnVideoSizeChangedListener() {
            @Override
            public void onVideoSizeChanged(int width, int height) {
                //视频分辨率变化回调
            }
        });
        mAliPlayer.setOnRenderingStartListener(new IPlayer.OnRenderingStartListener() {
            @Override
            public void onRenderingStart() {
                //首帧渲染显示事件
                WritableMap body = Arguments.createMap();
                body.putInt("event", VIDEO_PLAYING_RENDER);
                mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), EVENT_CALLBACK, body);
            }
        });


        mAliPlayer.setOnLoadingStatusListener(new IPlayer.OnLoadingStatusListener() {
            @Override
            public void onLoadingBegin() {
                //缓冲开始。
            }
            @Override
            public void onLoadingProgress(int percent, float kbps) {
                //缓冲进度
            }
            @Override
            public void onLoadingEnd() {
                //缓冲结束
            }
        });
        mAliPlayer.setOnSeekCompleteListener(new IPlayer.OnSeekCompleteListener() {
            @Override
            public void onSeekComplete() {
                //拖动结束
                WritableMap body = Arguments.createMap();
                body.putInt("event", VIDEO_PLAYING_SEEK);
                //拖动结束
                mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), EVENT_CALLBACK, body);
            }
        });


        mAliPlayer.setOnStateChangedListener(new IPlayer.OnStateChangedListener() {
            @Override
            public void onStateChanged(int newState) {
                //播放器状态改变事件
            }
        });

        mAliPlayer.setOnInfoListener(new IPlayer.OnInfoListener() {
            @Override
            public void onInfo(InfoBean infoBean) {
                 Log.e(TAG, "Code:"+infoBean.getCode()+" getExtraMsg:"+infoBean.getExtraMsg()+" getExtraValue:"+infoBean.getExtraValue());
                //其他信息的事件，type包括了：循环播放开始，缓冲位置，当前播放位置，自动播放开始等
                String code = String.valueOf(infoBean.getCode());
                //播放到哪里
                if(code == "CurrentPosition"){
                    long currentTime = infoBean.getExtraValue();
                    long duration = mAliPlayer.getDuration();
                    WritableMap body = Arguments.createMap();
                    body.putString("currentTime", currentTime + "");
                    body.putString("duration", duration + "");
                    mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), PLAYING_CALLBACK, body);
                }
                //缓存到哪里
                if(code == "BufferedPosition"){
                    long buffered = infoBean.getExtraValue();
                    WritableMap body = Arguments.createMap();
                    body.putString("buffered", buffered + "");
                    mEventEmitter.receiveEvent(mAliyunPlayerView.getId(), PLAYING_CALLBACK, body);
                }
            }
        });

    }


    @Nullable
    @Override
    public Map<String, Object> getExportedCustomDirectEventTypeConstants() {
        MapBuilder.Builder builder = MapBuilder.builder();
        builder.put(EVENT_CALLBACK, MapBuilder.of("registrationName", EVENT_CALLBACK));
        builder.put(PLAYING_CALLBACK, MapBuilder.of("registrationName", PLAYING_CALLBACK));
        return builder.build();
    }


    @Override
    public void receiveCommand(AliyunPlayerView root, int commandId, @Nullable ReadableArray args) {
        switch (commandId) {
            case VIDEO_PAUSE:
                if (mAliPlayer != null) {
                    mAliPlayer.pause();
                }
                break;
            case VIDEO_RESUME:
                if (mAliPlayer != null) {
                    mAliPlayer.start();
                }
                break;
            case VIDEO_STOP:
                if (mAliPlayer != null) {
                    mAliPlayer.stop();
                }
                break;
            case VIDEO_SEEKTOTIME:
                if (mAliPlayer != null) {
                    Log.e(TAG, "seekTo:"+args.getInt(0));
                    mAliPlayer.seekTo(args.getInt(0),IPlayer.SeekMode.Accurate);
                }
                break;
            case VIDEO_REPLAY:
                Log.e("TAG", "重新播放");
                if (mAliPlayer != null) {
                    mAliPlayer.seekTo(0,IPlayer.SeekMode.Accurate);
                    mAliPlayer.start();
                }
                break;
        }
    }

    @Nullable
    @Override
    public Map<String, Integer> getCommandsMap() {
        Map<String, Integer> map = this.CreateMap(
                "pause", VIDEO_PAUSE,
                "resume", VIDEO_RESUME,
                "stop", VIDEO_STOP,
                "seekToTime", VIDEO_SEEKTOTIME,
                "rePlay", VIDEO_REPLAY
        );

        return map;
    }

    private <K, V> Map<K, V> CreateMap(
            K k1, V v1, K k2, V v2, K k3, V v3, K k4, V v4, K k5, V v5) {
        Map map = new HashMap<K, V>();
        map.put(k1, v1);
        map.put(k2, v2);
        map.put(k3, v3);
        map.put(k4, v4);
        map.put(k5, v5);
        return map;
    }

    @Override
    public void onDropViewInstance(AliyunPlayerView view) {
        Log.e("TAG", "组件销毁了");
		if (mAliPlayer != null) {
			mAliPlayer.stop();
			mAliPlayer.release();
			mAliPlayer = null;
		}
        view.destroyDrawingCache();
        super.onDropViewInstance(view);
    }
}

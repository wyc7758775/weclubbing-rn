package com.weclubbing.aliyunplayer;

import com.aliyun.player.AliListPlayer;
import com.aliyun.player.AliPlayer;
import com.aliyun.player.AliPlayerFactory;
import com.aliyun.player.IPlayer;
import com.aliyun.player.source.UrlSource;
import com.aliyun.player.bean.ErrorInfo;
import com.aliyun.player.bean.InfoBean;
import com.aliyun.player.nativeclass.CacheConfig;
import com.aliyun.player.nativeclass.PlayerConfig;
import com.aliyun.player.nativeclass.TrackInfo;

import android.view.TextureView;
import android.graphics.SurfaceTexture;
import android.view.Surface;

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

//阿里云列表播放器
public class AliyunPlayListSecondManager extends SimpleViewManager<AliyunPlayerListSecondView> {
    private static final String TAG = "AliyunPlayManager";
    public static final String REACT_CLASS = "AliyunPlayListSecond";
    private static final String PLAYING_CALLBACK = "onPlayingCallback";
    private static final String EVENT_CALLBACK = "onEventCallback";

    private static final int VIDEO_PAUSE = 1;
    private static final int VIDEO_RESUME = 2;
    private static final int VIDEO_STOP = 3;
    private static final int VIDEO_SEEKTOTIME = 4;
    private static final int VIDEO_REPLAY = 5;
    private static final int VIDEO_RELOAD = 6;
    private static final int VIDEO_ADD_SOURCE = 7;

    private static final int VIDEO_MOVE_TO = 2008;
    private static final int VIDEO_TO_NEXT = 2009;
    private static final int VIDEO_TO_PREV = 2010;

    private static final int VIDEO_PLAYING_PREPARED = 1001;
    private static final int VIDEO_PLAYING_RENDER = 1002;
     private static final int VIDEO_PLAYING_COMPLETE = 1003;
    private static final int VIDEO_PLAYING_SEEK = 1004;

    private static final int PRELOAD_COUNT = 3;//上下各3个，一共就7个

    /**
     * 真正的播放器实例对象
     */
    private AliListPlayer mAliPlayer;
    private AliyunPlayerListSecondView mAliyunPlayerView;
    //视频渲染view
    private TextureView mSurfaceView;

    SurfaceTexture mSurfaceTexture = null;

    Surface mSurface = null;

    // 事件发送者
    private RCTEventEmitter mEventEmitter;

    @Override
    public String getName() {
        return REACT_CLASS;
    }

    @Override
    protected AliyunPlayerListSecondView createViewInstance(ThemedReactContext context) {
        Log.e("TAG", "组件创建了");
        mEventEmitter = context.getJSModule(RCTEventEmitter.class);

        mAliPlayer = AliPlayerFactory.createAliListPlayer(context.getApplicationContext());
        AliyunPlayerListSecondView view = new AliyunPlayerListSecondView(context);
        mAliyunPlayerView = view;
        mSurfaceView = new TextureView(context);
        view.addView(mSurfaceView);
        //mAliPlayer.setDisplay(mSurfaceView.getHolder());
        //mSurfaceTexture = surfaceTexture;
        //mSurface = new Surface(surfaceTexture);
          //设置播放的surface
        //mAliPlayer.setSurface(mSurface);

        mAliPlayer.setAutoPlay(true);
        mAliPlayer.setScaleMode(IPlayer.ScaleMode.SCALE_ASPECT_FIT);
        // 缓存配置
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
        // 其他设置
        PlayerConfig config = mAliPlayer.getConfig();
        //停止之后清空画面。防止画面残留（建议设置）
        config.mClearFrameWhenStop = true;
        mAliPlayer.setConfig(config);
        //开启循环播放。短视频一般都是循环播放的
        mAliPlayer.setLoop(true);
        //开启自动播放。
        mAliPlayer.setAutoPlay(true);
          //设置预加载视频数量
        mAliPlayer.setPreloadCount(PRELOAD_COUNT);

       ///设置监听
        mSurfaceView.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() {
              @Override
              public void onSurfaceTextureAvailable(SurfaceTexture surfaceTexture, int width, int height) {
                //缓存SurfaceTexture，在退后台再进时使用
                  mSurfaceTexture = surfaceTexture;
                  mSurface = new Surface(surfaceTexture);
                  //设置播放的surface
                  if(mAliPlayer != null){
                        mAliPlayer.setSurface(mSurface);
                                    //重绘界面，立即刷新界面
                        mAliPlayer.redraw();
                  }

              }
              @Override
              public void onSurfaceTextureSizeChanged(SurfaceTexture surface, int width, int height) {
                //画面大小变化的时候重绘界面，立即刷新界面
                if(mAliPlayer != null){
                    mAliPlayer.redraw();
                }

              }
              @Override
              public boolean onSurfaceTextureDestroyed(SurfaceTexture surface) {
                //这里一定要return false。这样SurfaceTexture不会被系统销毁
                  return false;
              }
              @Override
              public void onSurfaceTextureUpdated(SurfaceTexture surface) {
              }
          });
        return view;
    }

    /**
     * 准备视频(异步)
     */
    @ReactProp(name = "prepareAsyncParams")
    public void setPrepareAsyncParams(AliyunPlayerListSecondView view, ReadableMap options) {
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
    protected void addEventEmitters(ThemedReactContext reactContext, AliyunPlayerListSecondView view) {
        this.onListener(reactContext, view);
    }

    /**
     * 播放器监听事件
     *
     * @param reactContext
     * @param view
     */
    private void onListener(final ThemedReactContext reactContext, AliyunPlayerListSecondView view) {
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

        mAliPlayer.setOnTrackChangedListener(new IPlayer.OnTrackChangedListener() {
            @Override
            public void onChangedSuccess(TrackInfo trackInfo) {
                Log.e("TAG", "onChangedSuccess");
                //切换成功
                if(mAliPlayer != null){
                    mAliPlayer.start();
                }

            }
            @Override
            public void onChangedFail(TrackInfo trackInfo, ErrorInfo errorInfo) {
                //切换失败。失败原因通过errorInfo.getMsg()获取
                 Log.e("TAG", "onChangederrorInfo"+errorInfo.getMsg());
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
    public void receiveCommand(AliyunPlayerListSecondView root, int commandId, @Nullable ReadableArray args) {
        switch (commandId) {
            case VIDEO_PAUSE:
                Log.e("TAG", "暂停");
                if (mAliPlayer != null) {
                    mAliPlayer.pause();
                }
                break;
            case VIDEO_RESUME:
                Log.e("TAG", "重新播放");
                if (mAliPlayer != null && mSurface != null) {
                    Log.e("TAG", "不空的情况");
                    mAliPlayer.setSurface(mSurface);
                    mAliPlayer.redraw();
                    mAliPlayer.start();
                }
                break;
            case VIDEO_STOP:
                Log.e("TAG", "停止播放");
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
           case VIDEO_ADD_SOURCE:
               Log.e("TAG", "添加资源");
               if (mAliPlayer != null) {
                    //id需要唯一，商品列表可以用商品code来当key
                    Log.e(TAG, "addUrl:"+args.getString(0)+ " uid:"+args.getString(1));
                    mAliPlayer.addUrl(args.getString(0), args.getString(1));
               }
               break;
           case VIDEO_MOVE_TO:
              Log.e("TAG", "切换视频");
              if (mAliPlayer != null) {
                   Log.e(TAG, "moveToUID:"+args.getString(0));
                   mAliPlayer.moveTo(args.getString(0));
              }
              break;
            case VIDEO_TO_NEXT:
                Log.e("TAG", "切换下一个视频");
                if (mAliPlayer != null) {
                     Log.e(TAG, "moveToNext:");
                     mAliPlayer.moveToNext();
                }
            break;
            case VIDEO_TO_PREV:
                Log.e("TAG", "切换上一个视频");
                if (mAliPlayer != null) {
                     Log.e(TAG, "moveToPrev:");
                     mAliPlayer.moveToPrev();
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
                "rePlay", VIDEO_REPLAY,
                "addSource",VIDEO_ADD_SOURCE,
                "moveTo",VIDEO_MOVE_TO,
                "moveToNext",VIDEO_TO_NEXT,
                "moveToPrev",VIDEO_TO_PREV
        );

        return map;
    }

    private <K, V> Map<K, V> CreateMap(
            K k1, V v1, K k2, V v2, K k3, V v3, K k4, V v4,
             K k5, V v5, K k6, V v6, K k7, V v7, K k8, V v8, K k9, V v9) {
        Map map = new HashMap<K, V>();
        map.put(k1, v1);
        map.put(k2, v2);
        map.put(k3, v3);
        map.put(k4, v4);
        map.put(k5, v5);
        map.put(k6, v6);
        map.put(k7, v7);
        map.put(k8, v8);
        map.put(k9, v9);
        return map;
    }

    @Override
    public void onDropViewInstance(AliyunPlayerListSecondView view) {
        Log.e("TAG", "组件销毁了");
        //释放surface
        if(mAliPlayer!= null){
            mAliPlayer.setSurface(null);
        }
        //如果按照第4步使用了TextureView，那么还需要释放缓存的surface
        if (mSurface != null) {
            mSurface.release();
        }
        if (mSurfaceTexture != null) {
            mSurfaceTexture.release();
        }
        //释放播放器
        if (mAliPlayer != null) {
            mAliPlayer.stop();
            mAliPlayer.release();
            mAliPlayer = null;
        }
        view.destroyDrawingCache();
        super.onDropViewInstance(view);
    }
}

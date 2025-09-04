package com.weclubbing;

import android.content.Context;
import android.util.Log;

import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.events.RCTEventEmitter;
import com.tencent.rtmp.TXLivePusher;
import com.tencent.rtmp.ui.TXCloudVideoView;

import java.util.HashMap;
import java.util.Map;

import javax.annotation.Nullable;

/**
 * Created by mac on 2019/12/24.
 */

public class LivePushView extends SimpleViewManager<IPlayLayout> {
    //public static final String TAG                = "LivePlayView";
    public static final String REACT_CLASS        = "LivePushView";
    //public static final String mPushURL        = "rtmp://tx.vicpalm.com/live/test?txSecret=97cfae3c33eaad4b8f94c14333a18f6e&txTime=5E062A7F";
    //private IPlayLayout mPlayLayout                = null;
    // 事件发送者
    private RCTEventEmitter mEventEmitter;
    private static final int VIDEO_PREVIEW            = 1;
    private static final int VIDEO_STARTPUSH          = 2;
    private static final int VIDEO_STOPPREVIEW        = 3;
    private static final int VIDEO_STOPPUSH           = 4;
    private static final int VIDEO_SEEKTOTIME         = 5;
    private Context mContext = null;
    private TXLivePusher mLivePusher = null;
    private TXCloudVideoView mTXCloudVideoView = null;
    private IPlayLayout mPlayLayout = null;
    @Override
    public String getName() {
        return REACT_CLASS;
    }

    protected IPlayLayout createViewInstance(ThemedReactContext context) {
        Log.e("hyz", "LivePushView createViewInstance");
        mPlayLayout = new IPlayLayout(context);
        mContext = context;
        LivePlayManage.getInstance(mContext).setIPushLayout(mPlayLayout);
        return mPlayLayout;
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

    @Nullable
    @Override
    public Map<String, Integer> getCommandsMap() {
        Map<String, Integer> map = this.CreateMap(
                "preView",VIDEO_PREVIEW,
                "startPush", VIDEO_STARTPUSH,
                "stopPreView", VIDEO_STOPPREVIEW,
                "stopPush", VIDEO_STOPPUSH,
                "seekToTime", VIDEO_SEEKTOTIME
        );

        return map;
    }

    @Override
    public void receiveCommand(IPlayLayout root, int commandId, @Nullable ReadableArray args) {
        Log.d("receiveCommand", "args="+args.toString());
        switch (commandId) {
            case VIDEO_PREVIEW:
                //LivePlayManage.getInstance(mContext).startCameraPreview(root);
                break;
            case VIDEO_STARTPUSH:
                Log.d("receiveCommand", "startPusher=="+args.getString(0));
                break;
            case VIDEO_STOPPREVIEW:
                //LivePlayManage.getInstance(mContext).stopCameraPreview(false);
                break;
            case VIDEO_STOPPUSH:

                break;
            case VIDEO_SEEKTOTIME:

                break;
        }
    }
}


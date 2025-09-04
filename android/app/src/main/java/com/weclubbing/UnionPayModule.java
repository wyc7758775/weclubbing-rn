package com.weclubbing;

import android.util.Log;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.unionpay.UPPayAssistEx;

public class UnionPayModule extends ReactContextBaseJavaModule {
    public UnionPayModule(ReactApplicationContext reactContext) {
        super(reactContext);
        Log.d("UnionPayModule","---super---");
    }
    @Override
    public String getName() {
        return "UnionPay";
    }
    /**
     * 提交支付
     */
    @ReactMethod
    public void startPay(String tn, String mode) {
        Log.d("onPageStart","------"+tn);
        UPPayAssistEx.startPay(getCurrentActivity(), null, null, tn, mode);
    }
}

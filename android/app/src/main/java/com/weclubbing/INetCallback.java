package com.weclubbing;

/**
 * Created by mac on 2020/4/14.
 */

public interface INetCallback {
    void onNetStatus(int status);
    void onMessage(NetConnect.ParamObject paramObj);
}

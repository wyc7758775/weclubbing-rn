package com.weclubbing;

import java.io.UnsupportedEncodingException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Created by mac on 2019/12/27.
 */

public  class LiveTool {
    private static String KEY = "b98cda339051ced5d1032a6341a60db4";
    private static final char[] DIGITS_LOWER =
            {'0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f'};

    public static final String key = "b98cda339051ced5d1032a6341a60db4";

    public static final String bizid = "tx";
    public static final String apppullbizid = "txtest";

    public static final String PUSH_URL = "rtmp://" + bizid + ".vicpalm.com/live/" + bizid + "_";
    //public static final String PULL_URL = "rtmp://" + bizid + ".vicpalm.com/live/" + bizid + "_";

    /**
     * app拉流地址
     */
    public static final String PULL_URL = "http://" + apppullbizid + ".vicpalm.com/live/"+ apppullbizid + "_";

    private static String byteArrayToHexString(byte[] data) {
        char[] out = new char[data.length << 1];

        for (int i = 0, j = 0; i < data.length; i++) {
            out[j++] = DIGITS_LOWER[(0xF0 & data[i]) >>> 4];
            out[j++] = DIGITS_LOWER[0x0F & data[i]];
        }
        return new String(out);
    }

    /**
     * 推流地址生成
     */
    public static String getPushUrl(String roomId) {
        Long now = System.currentTimeMillis() + 60L * 60L * 24L * 2L * 1000L;// 有效期为2天，要转成long类型，不然为负数
        // 当前毫秒数+需要加上的时间毫秒数 = 过期时间毫秒数
        Long txTime = now / 1000;// 推流码过期时间秒数

        String safeUrl = getSafeUrl2(key, bizid + "_" + roomId, txTime);

        String realPushUrl = PUSH_URL + roomId + "?bizid=" + bizid + "&" + safeUrl;

        return realPushUrl;
    }

    public static String getSafeUrl2(String key, String streamId, long txTime) {
        String input = new StringBuilder().append(key).append(streamId).append(Long.toHexString(txTime).toUpperCase()).toString();

        String txSecret = null;

        MessageDigest messageDigest = null;
        try {
            messageDigest = MessageDigest.getInstance("MD5");
            txSecret  = byteArrayToHexString(messageDigest.digest(input.getBytes("UTF-8")));
        } catch (NoSuchAlgorithmException | UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        // txSecret = MD5Encode.stringToMD5(input);

        return txSecret == null ? "" : new StringBuilder().append("txSecret=").append(txSecret).append("&").append("txTime=").append(Long.toHexString(txTime).toUpperCase()).toString();
    }

    /**
     * APP拉流地址获得
     */
    public static String getPullUrl(String roomId) {
        String appPullUrl = PULL_URL + roomId + ".flv";
        return appPullUrl;
    }
}

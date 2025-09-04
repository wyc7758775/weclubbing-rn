package com.weclubbing;

import android.content.Context;
import android.os.Handler;
import android.os.Message;
import android.os.Parcelable;
import android.support.v7.app.AppCompatActivity;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.lang.reflect.Array;
import java.net.Socket;
import java.util.ArrayList;
import java.util.Iterator;
import java.io.UnsupportedEncodingException;
import static java.lang.System.currentTimeMillis;

public class NetConnect extends AppCompatActivity {
    private final int mSize = 1024*1024;
    private Context mContext = null;
    private byte mByteBuffer[] = new byte[1024*2];
    byte[] mSendBuffer =  new byte[mSize];
    private byte mSaveByteBuffer[] = new byte[mSize];
    private long msgIdNum = 0;
    private Thread mThread = null;
    private Socket mSocket = null;
    private Thread mSendMsgThread = null;
    private OutputStream mOutputStream = null;
    private InputStream mInputStream = null;
    private Button mButton = null;
    static public final int PING_TYPE = 1;
    static public final int MESSAGE_TYPE = 2;
    static public final int REGISTER_TYPE = 3;
    private ArrayList<ParamObject>  messageList= new ArrayList<ParamObject>();
    private ArrayList<ParamObject>  messageListcp= new ArrayList<ParamObject>();
    private ArrayList<INetCallback>  mINetCallbackList= new ArrayList<INetCallback>();
    private ArrayList<ParamObject>  mRecMsgList= new ArrayList<ParamObject>();
    private final int IDLE = 0;
    private final int SOCKET_CONNECTING = 1;
    private final int SOCKET_CONNECTED = 2;
    private final int REGISTING = 3;
    private final int REGISTED = 4;
    private String mUid = null;
    private String mDeviceId = null;
    private int mDoNetStatus = 0;
    public String ip = "test.vicpalm.com";
    public int port = 9090;
    private int mMsgCheckoutCount = 0;
    private MHandler mhandler = new MHandler();
    private HeartCheckRun mHeartCheckRun = null;
    private static NetConnect instance = null;
    private int mMessageListcpSize   = 0;

    public class ParamObject{
        public String mCid = null;
        public long mCt = 0;
        public int mType = 0;
        public String mData = null;
        public INetCallback mCallback = null;
        public long  giveUpTime = 60;//单位是秒,发送60不成功丢弃该消息
        public int mSendStatus = 2;//用于判断该消息是否发送成功的标记，成功为0，失败为-1,1为发送中，2为闲置状态
        public boolean retMsg = false;
        public String groupId = null;
        public ParamObject(int type,String data){
            mType = type;
            mData = data;
        }
        public ParamObject(){

        }
    }

    private NetConnect(Context context) {
        mContext = context;
    }

    public static NetConnect getInstance(Context context) {
        if (instance == null) {
            instance = new NetConnect(context);
        }
        return instance;
    }

    private void checkTimeOutMsg(){
        mMsgCheckoutCount = mMsgCheckoutCount + 1;
        synchronized (messageListcp){
            int arrSize = messageListcp.size();
            if(mMsgCheckoutCount > 20){//20次定时器再查过时消息
                mMsgCheckoutCount = 0;

                Iterator<ParamObject> listCp = messageListcp.iterator();
                long t  = System.currentTimeMillis();
                while (listCp.hasNext()) {
                    ParamObject p = listCp.next();
                    long diff = (t - p.mCt)/1000l;
                    if(p.giveUpTime < 0){
                        p.giveUpTime = 0;
                    }
                    //Log.d("hyz","diff="+diff);
                    if(diff > p.giveUpTime){ //超时没发出去的，从队列清除
                        if(p.mCallback != null){
                            p.mSendStatus = -1;
                            p.mCallback.onMessage(p);
                        }
                        listCp.remove();
                        Log.d("hyz","checkTimeOutMsg p.mData="+p.mData+" p.mType="+p.mType);
                    }
                }
            }
        }
    }



    public class HeartCheckRun implements Runnable {
        private int TIME_OUT = 4000;
        private int TOTAL_TRY_TIME = 3;
        private int hadTryTime = 0;
        private String msgStr;

        public void reset(){
            //Log.d("hyz","reset");
            hadTryTime = 0;
        }

        @Override
        public void run() {
            while (true) {
                try {
                    if(TOTAL_TRY_TIME <= hadTryTime){
                        //onNetStatusChange(-1);
                        Log.d("hyz","time out hadTryTime="+hadTryTime);
                        if(mSocket != null){
                            mInputStream.close();
                            mInputStream = null;
                            mSocket.close();
                            mSocket = null;
                        }
                        hadTryTime = 0;
                        mDoNetStatus = SOCKET_CONNECTING;
                        resetListMsg();
                        connect(ip,port);
                    }else{
                        if(mDoNetStatus == REGISTED){
                            ping();
                        }
                        checkTimeOutMsg();
                        hadTryTime = hadTryTime + 1;

                    }
                    Thread.sleep(TIME_OUT);
                } catch (Exception e) {
                    e.printStackTrace();
                }

            }

        }
    }

    //Handler静态内部类 防止内存泄漏
    private  class MHandler extends Handler {
        //WeakReference<MainActivity> weakReference;

        public MHandler() {
            //weakReference = new WeakReference<MainActivity>(mainActivity);
        }

        @Override
        public void handleMessage(Message msg) {
            //MainActivity mainActivity = weakReference.get();
            //if (mainActivity != null) {

            //}

            if(msg.what == 1){ //send msg
            }else if(msg.what == 2){//rec msg
                Bundle bundle =  msg.getData();
                int type = bundle.getInt("mType");
                String str = bundle.getString("mValue");
                ParamObject po = new ParamObject(type,str);
                onRecMsg(po);
                //Log.d("hyz","rec str="+str);

            }
        }
    }

//     protected void onCreate(Bundle savedInstanceState) {
//         super.onCreate(savedInstanceState);
//         setContentView(R.layout.activity_main);
// //        mButton = (Button)findViewById(R.id.button);
// //        mButton.setOnClickListener(new View.OnClickListener() {
// //            @Override
// //            public void onClick(View view) {
// //                Log.d("hyz","onClick");
// //
// //            }
// //        });

//         //Log.d("hyz","iiiiii="+tm);
//         init("44511");
//         connect(ip2,port);
//     }

    public void connect(final String ipAddress, final int port) {
        if(mInputStream != null){
            try{
                mInputStream.close();
            }catch (Exception e){}
            mInputStream = null;
        }

        if(mOutputStream != null){
            try{
                mOutputStream.close();
            }catch (Exception e){}
            mOutputStream = null;
        }

        if(mSocket != null){
            try{
                mSocket.close();
            }catch (Exception e){}
            mSocket = null;
        }

        if(mThread != null){
            mThread.interrupt();
            mThread = null;
        }
        this.ip = ipAddress;
        this.port = port;

        //Log.d("hyz","ipAddress="+ipAddress);
        mThread = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Log.d("hyz","new Socket start");
                    mSocket = new Socket(ipAddress, port);
                    Log.d("hyz","new Socket end");
                    //mSocket.setSoTimeout ( 2 * 1000 );//设置超时时间
                    mInputStream = mSocket.getInputStream();
                    mDoNetStatus = SOCKET_CONNECTED;
                    if(mUid != null){
                        regist(mUid , mDeviceId);
                    }else{
                        Log.e("hyz","you shound init first");
                    }
                    if(mHeartCheckRun == null){
                        mHeartCheckRun = new HeartCheckRun();
                        new Thread(mHeartCheckRun).start();
                    }
                    int ret = 0;
                    int acount = 0;
                    int msLen = 0;
                    Log.d("hyz","reading");
                    try{
                        while ((ret = mInputStream.read(mByteBuffer))!= -1) {
                            String ssss = new String(mByteBuffer,0,ret,"UTF-8");
                            Log.d("hyz","read="+ssss);
                            //Log.d("hyz","read ret = "+ ret);
                            //for(int kk = 0;kk < ret;kk++){
                            //    Log.d("hyz","mByteBuffer="+Integer.toHexString(mByteBuffer[kk]) + " kk="+kk);
                            //}
                            if(mHeartCheckRun != null){
                                mHeartCheckRun.reset();
                            }
                            if(acount > 0){
                                if(mSize - acount < ret){
                                    Log.d("hyz","cp erro");
                                    ret = mSize - acount;
                                    if(ret > 0){
                                        System.arraycopy(mByteBuffer,0,mSaveByteBuffer,acount,ret);
                                        acount = ret + acount;
                                    }
                                }else{
                                    Log.d("hyz","cp acount="+acount);
                                    System.arraycopy(mByteBuffer,0,mSaveByteBuffer,acount,ret);
                                    acount = ret + acount;
                                }
                                if(msLen + 2 == acount){
                                    Log.d("hyz","parseMessage acount="+acount);
                                    parseMessage(mSaveByteBuffer, msLen + 2);
                                    acount = 0;
                                    for(int k = 0;k < mByteBuffer.length;k++){
                                        mByteBuffer[k] = 0;
                                    }
                                }else if(msLen + 2 < acount){
                                    acount = 0;
                                }
                            }else{
                                msLen = bytesToIntBig(mByteBuffer,0,2);

                                if(msLen > mSize){
                                    Log.d("hyz","msLen > mSize msLen="+msLen);
                                    return;
                                }
                                //Log.d("hyz","parseMessage1 msLen="+msLen);
                                if(msLen + 2 <= ret){//大部分走这里，说明一次就读取了所有发送的字节
                                    //Log.d("hyz","parseMessage2 msLen="+msLen);
                                    if(msLen + 2 == ret){
                                        parseMessage(mByteBuffer, msLen + 2);
                                        acount = 0;
                                    }else{
                                        int u_len = msLen + 2;
                                        int rever_len = 0;
                                        byte[] tempSaveBuffer = new byte[ret];
                                        parseMessage(mByteBuffer, u_len);
                                        while(true){
                                            rever_len = ret - u_len;
                                            if(rever_len >= 6){
                                                Log.d("hyz","rever_len1="+rever_len);
                                                System.arraycopy(mByteBuffer,u_len,tempSaveBuffer,0,rever_len);
                                                int get_len = bytesToIntBig(tempSaveBuffer,0,2);
                                                if(get_len < 4){
                                                    Log.e("hyz","get_len="+get_len);
                                                }else{
                                                    parseMessage(tempSaveBuffer, get_len + 2);
                                                    u_len = u_len + get_len + 2;
                                                }
                                            }else{
                                                Log.d("hyz","rever_len2="+rever_len);
                                                break;
                                            }
                                        }
                                    }
                                    //for(int k = 0;k < mByteBuffer.length;k++){
                                    //    mByteBuffer[k] = 0;
                                    //}
                                }else{
                                    System.arraycopy(mByteBuffer,0,mSaveByteBuffer,0,ret);
                                    acount = ret + acount;
                                }
                            }
                        }
                        onNetStatusChange(-1);
                    }catch (Exception e){//end try
                        Log.e("hyz","read erro="+e.toString());
                        if(mSocket != null){
                            mSocket.close();
                            mSocket = null;
                        }
                        onNetStatusChange(-1);
                    }
                    mDoNetStatus = IDLE;
                    Log.d("hyz","退出消息监听");
                } catch (IOException e) {
                    mDoNetStatus = IDLE;
                    //mSocket = null;
                    //mThread = null;
                    //e.printStackTrace();
                    Log.e("hyz"," Socket 异常");
                    Log.e("hyz","e="+e.toString());
                }

            }
        });
        mThread.start();
    }

    public void init(String uid,String deviceId){
        if(uid != null && uid != ""){
            if(mUid != null){
                if(mUid.equals(uid)){
                    return;
                }else{
                    destInit();
                }
            }
        }else{
            return;
        }
        newThreadSendCmd();
        mUid = uid;
        mDeviceId = deviceId;
    }

    public void destInit(){
        //newThreadSendCmd();
        mUid = null;
        if(mHeartCheckRun != null){
            mHeartCheckRun.reset();
        }
        synchronized (messageList) {
            messageList.clear();
            messageList.notify();
        }
        synchronized (messageListcp) {
            messageListcp.clear();
        }
        mINetCallbackList.clear();

        if(mInputStream != null){
            try{
                mInputStream.close();
            }catch (Exception e){}
            mInputStream = null;
        }

        if(mOutputStream != null){
            try{
                mOutputStream.close();
            }catch (Exception e){}
            mOutputStream = null;
        }

        if(mSocket != null){
            try{
                mSocket.close();
            }catch (Exception e){}
            mSocket = null;
        }

        if(mThread != null){
            mThread.interrupt();
            mThread = null;
        }
    }

    private int ping(){
        ParamObject msg = new ParamObject();
        msg.mType = PING_TYPE;
        synchronized (messageList) {
            messageList.add(msg);
            //Log.d("hyz","notify 2");
            messageList.notify();
        }
        return 0;
    }

    private void resetListMsg(){
        synchronized (messageListcp) {
            Iterator<ParamObject> list = messageListcp.iterator();
            while(list.hasNext()){
                ParamObject msg = list.next();
                if(msg.mType == PING_TYPE || msg.mType == REGISTER_TYPE){
                    list.remove();
                }else{
                    if(msg.mSendStatus == 1){
                        msg.mSendStatus = 2;
                    }
                }
                
                //Log.d("hyz","wait 2 messageList.size="+messageList.size());
            }
        }
    }

    private class SendMsgRunnable implements Runnable {
        private int msgType = 0;
        private String msgStr = null;
        public SendMsgRunnable(){

        }
        @Override
        public void run() {
            while(true){
                synchronized (messageList) {
                    try{
                        //Log.d("hyz","wait start");
                        messageList.wait();
                        //Log.d("hyz","wait end messageList.size="+messageList.size());
                    }catch (Exception e){
                        break;
                    }

                    Iterator<ParamObject> list = messageList.iterator();
                    while(list.hasNext()){
                        ParamObject msg = list.next() ;
                        synchronized (messageListcp){
                            messageListcp.add(msg);
                        }
                        list.remove();
                        //Log.d("hyz","wait 2 messageList.size="+messageList.size());
                    }
                }
                synchronized (messageListcp) {
                    //Log.d("hyz","doSendMsg messageListcp.size="+messageListcp.size());
                    //Iterator<ParamObject> list = messageListcp.iterator();
                    //Log.d("hyz","doSendMsg list.hasNext="+list.hasNext());
                    int si = messageListcp.size();
                    mMessageListcpSize = si;

                    Iterator<ParamObject> listcp = messageListcp.iterator();
                    while(listcp.hasNext()){
                        ParamObject msg = listcp.next() ;
                        if(mDoNetStatus == REGISTED){
                            if(msg.retMsg){//回复服务器消息
                                doSendMsg(msg.mData, msg.mType);
                                mMessageListcpSize = mMessageListcpSize -1;
                                listcp.remove();
                            }else{//主动发消息
                                if(msg.mSendStatus == 2){
                                    msg.mSendStatus = 1;
                                    doSendMsg(msg.mData, msg.mType);
                                }else{
                                    Log.d("hyz","msg.mSendStatus="+msg.mSendStatus+" msg.mData="+msg.mData+" msg.mType="+msg.mType);
                                }
                            }
                        }else{
                            if(msg.mType == REGISTER_TYPE){
                                if(msg.mSendStatus == 2){
                                    msg.mSendStatus = 1;
                                    doSendMsg(msg.mData, msg.mType);
                                }else{
                                    Log.d("hyz","msg.waitReturn2="+msg.mSendStatus+" msg.mData="+msg.mData);
                                }
                            }
                        }
                    }
                }
            }

        }
    }

    private void  newThreadSendCmd(){
        if(mSendMsgThread == null){
            SendMsgRunnable rn = new SendMsgRunnable();
            mSendMsgThread = new Thread(rn);
            mSendMsgThread.start();
        }
    }

    private long getMsgTime(){
        long time = System.currentTimeMillis();
        return time;
    }
    private String getMsgId(){
        String str = "";
        long time = System.currentTimeMillis();
        int ltoi = (int)(time%1000000);
        str = mUid + String.valueOf(msgIdNum)+String.valueOf(ltoi);
        if(msgIdNum > 2147483600){
            msgIdNum = 0;
        }
        return str;
    }

    private int doSendMsg(String msgStr,int msgType){
        //Log.d("hyz","doSendMsg msgStr="+msgStr);
        //Log.d("hyz","doSendMsg msgType="+msgType);
        byte[] arLen = new byte[2];
        byte[] tp= new byte[4];
        int blen = 0;
        int msgLeng = 0;
        int ret = 0;
        //String msgStr = "";
        if(msgStr != null && msgStr != ""){
            try{
                blen = msgStr.getBytes("UTF-8").length + 4;
                //Log.d("hyz","doSendMsg msgStr.lengt="+msgStr.length());
            }catch (UnsupportedEncodingException e){

            }

        }else{
            blen = 4;
        }

        if(blen > mSize){
            return -1;
        }
        for(int k = 0;k < mSize;k++){
            mSendBuffer[k] = 0;
        }
        //Log.d("hyz","doSendMsg blen1="+blen);
        intToBytesBig(arLen, blen,2);
        intToBytesBig(tp, msgType,4);
        cpArray(arLen, 0, mSendBuffer,0, arLen.length);
        cpArray(tp, 0, mSendBuffer,2, tp.length);
        if(msgStr != null && msgStr != ""){
            //System.arraycopy(id.getBytes(),0,bty,arLen.length+tp.length,id.length());
            try{
                byte idByte[] = msgStr.getBytes("UTF-8");
                cpArray(idByte, 0, mSendBuffer,6, idByte.length);
                msgLeng =  6 + idByte.length;
            }catch (UnsupportedEncodingException e){

            }

        }else{
            msgLeng =  6;
        }
        //Log.d("hyz","doSendMsg msgLeng1="+msgLeng);
        if(mSocket != null && mSocket.isConnected()){
            try{
                if(mOutputStream == null){
                    mOutputStream = mSocket.getOutputStream();
                }
                //DataOutputStream dataOut = new DataOutputStream();
                mOutputStream.write(mSendBuffer,0,msgLeng);
                //for(int i = 0; i < 2;i++){
                //    Log.d("hyz"," i="+i);
                //    Log.d("hyz", " arLen=" + Integer.toHexString(arLen[i]));
                //}
                //Log.d("hyz"," write msgLeng="+msgLeng);
                mOutputStream.flush();
                if(msgType == REGISTER_TYPE){
                    mDoNetStatus = REGISTING;
                }
                String res = new String(mSendBuffer,"UTF-8");
                //f(msgLeng != 6){
                   //Log.d("hyz","write ok msgLeng="+msgLeng+" res="+res);
                //}

            }catch (Exception e){
                Log.e("hyz","sendMsg erro ="+e.toString());
            }
        }else{
            Log.e("hyz","mSocket not connect");
        }
        return ret;
    }

    public int getConnetStatus(){
        return mDoNetStatus;
    }


    public void  parseMessage(byte[] src,int byteLen){
        int cmdType = 0;
        String cmdStr = "";
        if(byteLen < 6){
            Log.e("hyz","parseMessage byteLen < 6 byteLen="+byteLen);
            return ;
        }
        int tp = bytesToIntBig(src,2,4);
        byte buffer[] = new byte[byteLen - 6];
        cpArray(src, 6, buffer,0, byteLen - 6);
        cmdType = tp;
        try {
            cmdStr = new String(buffer,"UTF-8");
        }catch (Exception e){
            Log.e("hyz","e1="+e.toString());
            return;
        }

        if(tp == REGISTER_TYPE){
            mDoNetStatus = REGISTED;
        }else if(tp == PING_TYPE){
            //return;
        }
        Message msg = Message.obtain();
        Bundle b = new Bundle();
        b.putInt("mType",cmdType);
        b.putString("mValue",cmdStr);
        msg.setData(b);
        msg.what = 2;
        mhandler.sendMessage(msg);
        //Log.d("hyz","parseMessage mValue="+cmdStr);
        return ;
    }

    /**
     * 以大端模式将int转成byte[]
     */
    private byte[] intToBytesBig(byte src1[], int value,int type) {
        byte src[] = new byte[4];

        //Log.d("hyz","blen33="+value);
        //Log.d("hyz","toHexString="+Integer.toHexString(value));
        if(type == 2){
            //src = new byte[2];
            src[0] = (byte) ((value >> 8) & 0xFF);
            //Log.d("hyz","src[0]="+src[0]);
            src[1] = (byte) (value & 0xFF);
            //Log.d("hyz","src[1]="+src[1]);
            cpArray(src, 0, src1,0, 2);
        }else{
            //src = new byte[4];
            src[0] = (byte) ((value >> 24) & 0xFF);
            src[1] = (byte) ((value >> 16) & 0xFF);
            src[2] = (byte) ((value >> 8) & 0xFF);
            src[3] = (byte) (value & 0xFF);
            //System.arraycopy(src,0,src1,0,type);
            cpArray(src, 0, src1,0, 4);
        }
        return src;
    }

    /**
     * 以大端模式将byte[]转成int
     */
    private int bytesToIntBig(byte[] src, int offset, int byteLen) {
        int value;

        if(byteLen == 2){
            value = (int) (((src[offset + 0] & 0xFF) << 8) | (src[offset + 1] & 0xFF));
        }else{
            value = (int) (((src[offset] & 0xFF) << 24)
                    | ((src[offset + 1] & 0xFF) << 16)
                    | ((src[offset + 2] & 0xFF) << 8)
                    | (src[offset + 3] & 0xFF));
        }
        return value;
    }

    private int regist(String idStr,String deviceId){
        Log.d("hyz","regist");
        String jsStr = "";
        if(idStr == null){
            idStr = "";
        }
        try{
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("qn","zsrpush");
            jsonObject.put("platform","android");
            jsonObject.put("ver","1.1");
            jsonObject.put("userid",idStr);
            jsonObject.put("device",deviceId);
            jsonObject.put("_cid",getMsgId());
            jsStr = jsonObject.toString();
        }catch (JSONException e){
            Log.d("hyz","JSONObject e="+e.toString());
        }
        ParamObject msg = new ParamObject();
        msg.mType = REGISTER_TYPE;
        msg.mData = jsStr;
        synchronized (messageList) {
            messageList.add(msg);
            messageList.notify();
        }
        return 0;
    }

    private int cpArray(byte src[], int offset1, byte det[],int offset2,int srcLen){
        for(int i = 0; i < srcLen; i++){
            det[offset2 + i] = src[offset1 + i];
        }
        return 0;
    }

    public void addNetListener(INetCallback iNetCallback){
        if(iNetCallback != null){
            mINetCallbackList.add(iNetCallback);
        }
    }
    public void rmNetListener(INetCallback iNetCallback){
        if(iNetCallback != null){
            mINetCallbackList.remove(iNetCallback);
        }
    }

    private void onNetStatusChange(int status) {
        for(int i = 0; i < mINetCallbackList.size(); i++){
            mINetCallbackList.get(i).onNetStatus(status);
        }
    }

    public int getConnectStatus(){
        if(mSocket != null && mSocket.isConnected()){
            return 0;
        }else{
            return -1;
        }
    }

    public int broadcastMsg(String groupid,String  text, INetCallback callback){
        //Log.d("hyz","broadcastMsg text="+text);
        if(mSocket == null){
            Log.e("hyz","mSocket == null");
            return -1;
        }
        if(mMessageListcpSize > 2000){
            Log.e("hyz","broadcastMsg mMessageListcpSize ="+mMessageListcpSize);
            return -1;
        }
        ParamObject msg = new ParamObject();
        try{
            String cid = getMsgId();
            long ct = getMsgTime();
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("_cid",cid);
            jsonObject.put("_ct",ct);
            jsonObject.put("userid",mUid);
            if(groupid == null){
                groupid = "";
            }
            jsonObject.put("groupid",groupid);
            jsonObject.put("type",4);
            jsonObject.put("text",text);
            msg.mData = jsonObject.toString();
            msg.mCid = cid;
            msg.mCt = ct;
            msg.mType = MESSAGE_TYPE;
            msg.mCallback = callback;
        }catch (JSONException e){
            Log.e("hyz","JSONObject e="+e.toString());
            return -1;
        }

        synchronized (messageList) {
            messageList.add(msg);
            messageList.notify();
        }
        return 0;
    }

    public int joinGroup(String groupid, INetCallback callback){
        Log.d("hyz","socket joinGroup groupid="+groupid);
        if(mSocket == null){
            Log.e("hyz","mSocket == null");
            return -1;
        }
        if(mMessageListcpSize > 2000){
            Log.e("hyz","joinGroup mMessageListcpSize ="+mMessageListcpSize);
            return -1;
        }
        ParamObject msg = new ParamObject();
        try{
            String cid = getMsgId();
            long ct = getMsgTime();
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("_cid",cid);
            jsonObject.put("_ct",ct);
            if(groupid == null){
                groupid = "";
            }
            jsonObject.put("groupid",groupid);
            jsonObject.put("type",2);
            msg.mData = jsonObject.toString();
            msg.mCid = cid;
            msg.mCt = ct;
            msg.mType = MESSAGE_TYPE;
            msg.mCallback = callback;
        }catch (JSONException e){
            Log.e("hyz","JSONObject e="+e.toString());
            return -1;
        }

        synchronized (messageList) {
            //Log.d("hyz","messageList.add");
            messageList.add(msg);
            messageList.notify();
        }
        return 0;
    }

    public int sendMsg(String uid, String msgStr, INetCallback callback){
        Log.d("hyz","sendMsg msgStr="+msgStr);
        if(mSocket == null){
            Log.e("hyz","mSocket == null");
            return -1;
        }
        if(mMessageListcpSize > 2000){
            Log.e("hyz","sendMsg mMessageListcpSize ="+mMessageListcpSize);
            return -1;
        }
        ParamObject msg = new ParamObject();
        try{
            String cid = getMsgId();
            long ct = getMsgTime();
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("_cid",cid);
            jsonObject.put("_ct",ct);
            jsonObject.put("type",1);
            jsonObject.put("userid",uid);
            if(msgStr == null){
                msgStr = "";
            }
            jsonObject.put("text",msgStr);
            msg.mData = jsonObject.toString();
            msg.mCid = cid;
            msg.mCt = ct;
            msg.mType = MESSAGE_TYPE;
            msg.mCallback = callback;
        }catch (JSONException e){
            Log.e("hyz","JSONObject e="+e.toString());
            return -1;
        }

        synchronized (messageList) {
            Log.d("hyz","messageList.add");
            messageList.add(msg);
            messageList.notify();
        }
        return 0;
    }

    private void msgReturn(ParamObject obj){
        //JSONObject recObject = null;
        //try{
        //    recObject = new JSONObject(obj.mData);
        //}catch (JSONException e){
         //   Log.e("hyz","new JSONObject erro");
        //    return;
       // }
        JSONObject jsonObject = null;
        if(obj.mCid != null && obj.mCid != ""){
            try{
                jsonObject = new JSONObject();
                jsonObject.put("_sid",Integer.valueOf(obj.mCid));
                jsonObject.put("type",16);
            }catch (JSONException e){
                Log.e("hyz","msgRetur recObject.getString erro obj.mData="+obj.mData);
                return;
            }
            try{
                if(obj.mCt != 0){
                    jsonObject.put("_st",obj.mCt);
                }

            }catch (JSONException e){
                Log.w("hyz","msgRetur recObject.getString erro obj.mData1="+obj.mData);
            }
        }

        String groupId = null;
        try{
            //groupId = recObject.getString("groupId");
            if(obj.groupId != null && obj.groupId != ""){
                jsonObject.put("groupId",obj.groupId);
            }

        }catch (JSONException e){
            Log.w("hyz","msgRetur get groupId erro="+obj.mData);
        }

        if(mSocket == null){
            Log.e("hyz","mSocket == null");
            return ;
        }

        ParamObject msg = new ParamObject();
        msg.mData = jsonObject.toString();
        msg.mType = MESSAGE_TYPE;
        msg.mCid = obj.mCid;
        msg.groupId = obj.groupId;
        msg.retMsg = true;
        if(jsonObject == null){
            Log.e("hyz","jsonObject == null");
            return;
        }
        synchronized (messageList) {
            Log.d("hyz","messageList.add22");
            messageList.add(msg);
            messageList.notify();
        }
        //doSendMsg(jsonObject.toString(), MESSAGE_TYPE);
    }

    private void msgCallback(ParamObject obj){
        if(obj.mCid != null && obj.mCid != ""){
            msgReturn(obj);
            Iterator<ParamObject> paramList = mRecMsgList.iterator();
            while (paramList.hasNext()){//去掉重复消息
                ParamObject paramobj = paramList.next();
                if(paramobj.mCid != "" && paramobj.mCid != null && paramobj.mCid.equals(obj.mCid)
                        && paramobj.groupId != "" && paramobj.groupId != null && paramobj.groupId.equals(obj.groupId)){
                    Log.w("hyz","去掉重复消息 paramobj.mData="+paramobj.mData);
                    return;
                }
            }
            mRecMsgList.add(obj);
        }


        Iterator<INetCallback> cbList = mINetCallbackList.iterator();
        while (cbList.hasNext()){
            INetCallback ic = cbList.next();
            ic.onMessage(obj);
        }
        int size = mRecMsgList.size();
        if(size > 30){
            for(int i = 0; i < 12;i++){
                mRecMsgList.remove(i);
            }
        }
//        if(size > 4){
//            for(int i = 0; i < 2;i++){
//                mRecMsgList.remove(i);
//            }
//        }
//
//        for (int ii = 0; ii < mRecMsgList.size();ii++){
//            Log.d("hyz","ddd="+mRecMsgList.get(ii).mData);
//        }

        return ;
    }

    private void onRecMsg(ParamObject obj) {
        int type = obj.mType;
        String saveId = "";
        try{
            JSONObject recObject = null;
            if(type == PING_TYPE){
                recObject = null;
            }else{
                recObject = new JSONObject(obj.mData);
            }

            String cid = "";
            synchronized (messageListcp) {
                Iterator<ParamObject> listcp = messageListcp.iterator();
                while (listcp.hasNext()){
                    ParamObject param = listcp.next();
                    if(type == REGISTER_TYPE){
                        if(param.mType == REGISTER_TYPE){
                            onNetStatusChange(0);
                            //Log.d("hyz","messageListcp.remove");
                            listcp.remove();
                            mMessageListcpSize = mMessageListcpSize - 1;
                            return;
                        }
                    }else if(type == PING_TYPE){
                        listcp.remove();
                        mMessageListcpSize = mMessageListcpSize - 1;
                    }else{
                        saveId = param.mCid;
                        try{
                            cid = recObject.getString("_cid");
                            if(saveId.equals(cid)){//说明该消息是确认服务器收到消息确认返回，删除本地缓存发送的消息
                                if(param.mCallback != null){
                                    obj.mSendStatus = 0;
                                    param.mCallback.onMessage(obj);
                                }
                                listcp.remove();
                                mMessageListcpSize = mMessageListcpSize - 1;
                                return;
                            }
                        }catch (JSONException e){
                            Log.e("hyz","json 1not exit _cid v="+obj.mData);
                        }
                    }
                }

            }
            if(type == PING_TYPE){
                return;
            }
            int typemsg = -2;
            try{
                //typemsg = recObject.getString("typemsg");
                typemsg =recObject.getInt("typemsg");
            }catch (JSONException e){
                Log.w("hyz","json not exit typemsg v="+obj.mData);
                return;
            }


            if(typemsg == 1 || typemsg == 4){//红包和资料库 需要回复
                try{
                    obj.mCid = recObject.getString("_sid");
                }catch (JSONException e){
                    Log.w("hyz","json not exit _sid v="+obj.mData);
                    obj.mCid = null;
                    //return;
                }

                try{
                    obj.mCt = Long.valueOf(recObject.getString("_st"));
                }catch (JSONException e){
                    //Log.w("hyz","json not exit _ct v="+obj.mData);
                }
                try{
                    obj.groupId = recObject.getString("groupId");
                }catch (JSONException e){
                    //Log.w("hyz","json not exit _ct v="+obj.mData);
                }

                try{
                    obj.mData = recObject.getString("text");
                }catch (JSONException e){
                    //Log.w("hyz","json not exit _ct v="+obj.mData);
                }
                msgCallback(obj);
            }else if(typemsg == 3 ){//某某邀请某某进入直播间 ,不用回复
                obj.mCid = null;
                msgCallback(obj);
            }else{
                Log.w("hyz","其他消息 typemsg="+typemsg);
                try{
                    obj.mData = recObject.getString("text");
                }catch (JSONException e){
                    Log.w("hyz","json not exit _ct v="+obj.mData);
                }
                msgCallback(obj);
                Log.w("hyz","其他消息 typemsg="+typemsg);
            }


        }catch (Exception e){
            Log.e("hyz","onRecMsg new JSONObject erro="+e.toString());
        }

//        Iterator<INetCallback> cbList = mINetCallbackList.iterator();
//        while (cbList.hasNext()){
//            INetCallback ic = cbList.next();
//            ic.onMessage(obj);
//        }
    }
}

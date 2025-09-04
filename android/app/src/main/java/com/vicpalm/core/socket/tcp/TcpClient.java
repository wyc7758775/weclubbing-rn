package com.vicpalm.core.socket.tcp;

import java.net.Socket;

import android.content.Context;
import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketHandler;
import com.vicpalm.core.socket.SocketTarget;
import com.vicpalm.core.util.ContextUtils;

/**
 * tcp客户端连接
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
@SuppressWarnings("deprecation")
public class TcpClient extends Thread {
	
	//ip地址
	private String ip;
	//端口
	private int port;

	private Context context;
	
	//socket连接广播消息
	private String connect;
	//socket断开广播消息
	private String disconect;
	
	private SocketHandler handler;
	
	private SocketTarget target;
	
	public TcpClient(Context context, String ip, int port, String connect, String disconect, SocketHandler handler){
		super("TcpClientThread");
		this.context = context;
		this.ip = ip;
		this.port = port;
		this.connect = connect;
		this.disconect = disconect;
		this.handler = handler;
	}

	public void run(){
		try{
			Socket socket = new Socket(ip, port);
			target = new TcpSocket("TcpClient-TcpSocket", context, socket, ip, connect, disconect, handler);
			target.start();
			
		} catch(RuntimeException re){
			re.printStackTrace();
		} catch(OutOfMemoryError me){
			me.printStackTrace();
		} catch(Exception e){
			e.printStackTrace();
		}

		if(target == null){
			ContextUtils.broadcast(context, disconect, null, null);
		}
		
	}
	
	public void close(){
		try {
			super.stop();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		try {
			target.close();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		target = null;
	}
	
	public void send(SocketData data){
		try{
			target.send(data);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}
	
}
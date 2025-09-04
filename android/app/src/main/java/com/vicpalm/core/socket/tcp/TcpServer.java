package com.vicpalm.core.socket.tcp;

import java.net.ServerSocket;
import java.net.Socket;

import android.content.Context;
import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketHandler;
import com.vicpalm.core.socket.SocketTarget;
import com.vicpalm.core.util.ContextUtils;

@SuppressWarnings("deprecation")
public class TcpServer extends Thread {

	private Context context;
	//端口
	private int port;
	//服务停止广播消息
	private String stop;
	//消息接口
	private SocketHandler handler;
	//socket停止广播消息
	private String start;
	//socket停止广播消息
	private String connect;
	//socket停止广播消息
	private String disconnect;
	private SocketTarget target;
	private ServerSocket ss;
	
	public TcpServer(Context context, int port, String start, String stop, SocketHandler handler, String connect, String disconnect){
		super("TcpServerThread");
		this.context = context;
		this.port = port;
		this.start = start;
		this.stop = stop;
		this.handler = handler;
		this.connect = connect;
		this.disconnect = disconnect;
	}
	
	public void run() {
		
		Socket socket = null;
		
		try {
			
			//注册服务
			ss = new ServerSocket(port);
			
			ContextUtils.broadcast(context, start, null, null);

			while(true){
				
				socket = null;
				//接受连接
				socket = ss.accept();
				
				if(socket != null && (target == null || !target.isAlive())){
					target = null;
					target = new TcpSocket("TcpServerThread", context, socket, socket.getInetAddress().getHostAddress(), connect, disconnect, handler);
					target.start();
				}
				
				Thread.sleep(20);
				
			}
			
		} catch(RuntimeException re){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.tcp.error", "msg", re.getMessage());
		} catch(OutOfMemoryError me){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.tcp.error", "msg", me.getMessage());
		} catch(Exception e){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.tcp.error", "msg", e.getMessage());
		}
		
		ss = null;
		socket = null;
		
		ContextUtils.broadcast(context, stop, null, null);
		
		target = null;
		
		context = null;
		stop = null;
		handler = null;
		start = null;
		connect = null;
		disconnect = null;
	
	}
	
	public void close(){
		try {
			ss.close();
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

		try {
			super.stop();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		target = null;
		ss = null;
		context = null;
		stop = null;
		handler = null;
		start = null;
		connect = null;
		disconnect = null;
	}
	
	public void send(SocketData data){
		try {
			if(target != null){
				target.send(data);
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}
}
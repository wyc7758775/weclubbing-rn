package com.vicpalm.core.socket.tcp;

import java.net.Socket;

import android.content.Context;
import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketHandler;
import com.vicpalm.core.socket.SocketTarget;
import com.vicpalm.core.util.ContextUtils;

/**
 * tcp连接
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
@SuppressWarnings("deprecation")
public class TcpSocket extends Thread implements SocketTarget {
	
	//ip地址
	private String ip;

	private Context context;
	
	//socket连接广播消息
	private String connect;
	//socket停止广播消息
	private String disconect;
	
	private Socket socket;
	
	private SocketHandler handler;
	
	private TcpSocketRead read;
	private TcpSocketWrite write;
	
	public TcpSocket(String name, Context context, Socket socket, String ip, String connect, String disconect, SocketHandler handler){
		super(name);
		this.context = context;
		this.socket = socket;
		this.ip = ip;
		this.connect = connect;
		this.disconect = disconect;
		this.handler = handler;
	}

	public void run(){
		
		try{
			
			ContextUtils.broadcast(context, connect, "ip", ip);
			
			read = new TcpSocketRead(this.getName()+"-"+ip+"-read", this, socket, ip, handler);
			read.start();
			
			write = new TcpSocketWrite(this.getName()+"-"+ip+"-write", this, socket);
			write.start();
			
			while(read.isOk() && write.isOk()){
				Thread.sleep(500);
			}
			
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}

		try {
			if (read != null) {
				read.stop();
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		read = null;

		try {
			if (write != null) {
				write.stop();
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		write = null;
		
		try {
			if (socket != null) {
				socket.close();
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		
		socket = null;

		ContextUtils.broadcast(context, disconect, "ip", ip);
		
		ip = null;
		
	}
	
	public void close(){
		try {
			super.stop();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		try {
			read.stop();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		try {
			write.stop();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		read = null;
		write = null;
		socket = null;
		ip = null;
	}
	
	public void send(SocketData data){
		try{
			write.send(data);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}

	public boolean isOk() {
		// TODO Auto-generated method stub
		return socket != null && socket.isConnected() && !socket.isClosed();
	} 
	
}
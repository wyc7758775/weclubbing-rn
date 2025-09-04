package com.vicpalm.core.socket.tcp;

import java.io.InputStream;
import java.net.Socket;

import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketHandler;
import com.vicpalm.core.socket.SocketTarget;

public class TcpSocketRead extends Thread implements TcpSocketStatus {

	private Socket socket;
	//ip地址
	private String ip;
	//消息接口
	private SocketHandler handler;
	
	private SocketTarget target;
	
	public TcpSocketRead(String name, SocketTarget target, Socket socket, String ip, SocketHandler handler){
		super(name);
		this.target = target;
		this.socket = socket;
		this.ip = ip;
		this.handler = handler;
	}
	
	public void run() {
		
		InputStream is = null;
		
		SocketData data = null;
		long lastTime = System.currentTimeMillis();
		
		try{
			if (socket != null) {
				
				is = socket.getInputStream();
				//读取一行
				while (isOk()) {
					if(is.available() > 0){
						data = new SocketData();
						data.read(is);
						if(data.getLength() > 0){
							lastTime = System.currentTimeMillis();
							handler.received(target, ip, data);
						} else if(data.getProtocol() == 0){
							lastTime = System.currentTimeMillis();
						}
						data = null;
					} else {
						if(System.currentTimeMillis() - lastTime > 5000){
							break;
						}
						Thread.sleep(100);
					}
				}
				
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		try {
			if (socket != null) {
				socket.close();
			}
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		
		is = null;
		data = null;
		
		socket = null;
		ip = null;
		handler = null;
		
	}

	@Override
	public boolean isOk() {
		// TODO Auto-generated method stub
		return socket != null && socket.isConnected() && !socket.isClosed();
	}

}
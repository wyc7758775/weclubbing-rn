package com.vicpalm.core.socket.tcp;

import java.io.OutputStream;
import java.net.Socket;
import java.util.concurrent.ConcurrentLinkedQueue;

import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketTarget;

public class TcpSocketWrite extends Thread implements TcpSocketStatus  {

	private Socket socket;
	
	private ConcurrentLinkedQueue<SocketData> dataQueue = new ConcurrentLinkedQueue<SocketData>();
	
	public TcpSocketWrite(String name, SocketTarget target, Socket socket){
		super(name);
		this.socket = socket;
	}
	
	public void run() {
		
		OutputStream os = null;
		SocketData data = null;
		int sleepTime = 20;
		int sleepCount = 2000 / sleepTime;
		int sleepIndex = 0;
		try{
			if (socket != null) {
				os = socket.getOutputStream();
				while (isOk()) {
					if(dataQueue.size() > 0){
						sleepIndex = 0;
						data = dataQueue.poll();
						data.write(os);
					} else {
						sleepIndex = (sleepIndex + 1) % sleepCount;
						if(sleepIndex == 0){
							send(new SocketData(0, ""));
						}
						Thread.sleep(20);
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
		
		os = null;
		data = null;
		
	}
	
	public void send(SocketData data){
		try{
			dataQueue.add(data);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}

	@Override
	public boolean isOk() {
		// TODO Auto-generated method stub
		return socket != null && socket.isConnected() && !socket.isClosed();
	}

}
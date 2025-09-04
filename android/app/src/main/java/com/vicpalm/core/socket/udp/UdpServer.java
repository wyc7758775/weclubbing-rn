package com.vicpalm.core.socket.udp;

import java.net.DatagramPacket;
import java.net.DatagramSocket;

import android.content.Context;
import com.vicpalm.core.socket.SocketData;
import com.vicpalm.core.socket.SocketHandler;
import com.vicpalm.core.util.ContextUtils;

/**
 * udp服务
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class UdpServer extends Thread {

	private Context context;
	//端口
	private int port;
	
	private int maxDataPacketLen;
	//服务停止广播消息
	private String start;
	//服务停止广播消息
	private String stop;
	//消息接口
	private SocketHandler handler;
	
	private int protocol;
	
	public UdpServer(Context context, int protocol, int port, int maxDataPacketLen, String start, String stop, SocketHandler handler){
		super("UdpServerThread");
		this.context = context;
		this.port = port;
		this.maxDataPacketLen = maxDataPacketLen;
		this.start = start;
		this.stop = stop;
		this.handler = handler;
		this.protocol = protocol;
	}

	public void run() {
		
		DatagramSocket socket = null;
		DatagramPacket packet = null;
		
		byte[] data = null;
		
		String ip = null;
		
		try {
			
			//注册服务
			data = new byte[maxDataPacketLen];
			socket = new DatagramSocket(port);
			packet = new DatagramPacket(data, data.length);
			
			ContextUtils.broadcast(context, start, null, null);
			
			while (true) {
				//接收广播
				socket.receive(packet);
				
				if (null != packet && null != packet.getAddress()) {
					ip = packet.getAddress().toString().trim();
					ip = ip.replaceAll("/", "");
					if(packet.getLength() > 0){
						handler.received(null, ip, new  SocketData(protocol, data, packet.getLength()));
					}
				}
				Thread.sleep(20);
			}
			
		} catch(RuntimeException re){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.udp.error", "msg", re.getMessage());
		} catch(OutOfMemoryError me){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.udp.error", "msg", me.getMessage());
		} catch(Exception e){
			ContextUtils.broadcast(context, "com.vicpalm.core.socket.udp.error", "msg", e.getMessage());
		}
		
		ip = null;
		
		socket = null;
		packet = null;
		data = null;
		
		ContextUtils.broadcast(context, stop, null, null);
		
	}
}
package com.vicpalm.core.socket.udp;

import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;

/**
 * udp广播
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class UdpClient extends Thread {

	private String msg;
	
	private int port;
	
	private int maxDataPacketLen;
	
	public UdpClient(int port, int maxDataPacketLen, String msg){
		super("UdpClientThread");
		this.port = port;
		this.maxDataPacketLen = maxDataPacketLen;
		this.msg = msg;
	}

	public void run() {
		
		byte[] buffer = null;
		
		DatagramSocket socket = null;
		DatagramPacket packet = null;
		InetAddress addr = null;
		
		byte[] data = null;
		
		try {
			
			buffer = new byte[maxDataPacketLen];

			socket = new DatagramSocket(port);
			packet = new DatagramPacket(buffer, maxDataPacketLen);
			
			data = msg.getBytes();
			
			packet.setData(data);
			packet.setLength(data.length);
			packet.setPort(port);

			addr = InetAddress.getByName("255.255.255.255");
			packet.setAddress(addr);
			
		} catch(RuntimeException re){
			re.printStackTrace();
		} catch(OutOfMemoryError me){
			me.printStackTrace();
		} catch(Exception e){
			e.printStackTrace();
		}
		
		try {
			socket.send(packet);
			sleep(20);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		
		try {
			socket.close();
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
		
		buffer = null;
		socket = null;
		packet = null;
		addr = null;
		data = null;
		
	}
}
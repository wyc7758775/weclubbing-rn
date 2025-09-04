package com.vicpalm.core.socket;

/**
 * Socket
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public interface SocketTarget {
	
	/**
	 * 是否活着
	 * @return
	 */
	public boolean isAlive();
	
	/**
	 * 启动
	 */
	public void start();
	
	/**
	 * 关闭
	 */
	public void close();
	
	/**
	 * 发送
	 * @param data
	 */
	public void send(SocketData data);
	
}
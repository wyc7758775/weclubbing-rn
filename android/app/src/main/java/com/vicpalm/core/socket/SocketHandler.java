package com.vicpalm.core.socket;


/**
 * Socket消息接口
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public interface SocketHandler {
	
	/**
	 * 收到ip的msg消息
	 * @param ip
	 * @param type
	 * @param data
	 */
	public void received(SocketTarget target, String ip, SocketData data);
	
}
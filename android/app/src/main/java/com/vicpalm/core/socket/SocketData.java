package com.vicpalm.core.socket;

import java.io.InputStream;
import java.io.OutputStream;

import com.vicpalm.core.util.DataUtils;

/**
 * Socket传输数据
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class SocketData {
	
	public final int LENGTH = 10 * 1024 * 1024;
	/**
	 * 协议类型
	 */
	private int protocol;
	
	private byte[] data;
	
	private int length;
	
	public SocketData(){
	}
	
	public SocketData(int protocol, String msg) throws Exception {
		try{
			this.protocol = protocol;
			this.data = msg.getBytes();
			this.length = data.length;
		}catch(Exception e){
		}
		if(this.length < 0 || this.length > LENGTH){
			throw new Exception("data error");
		}
	}
	
	public SocketData(int protocol, byte[] msg, int len) throws Exception {
		this.protocol = protocol;
		this.data = new byte[len];
		this.length = len;
		if(this.length < 0 || this.length > LENGTH){
			throw new Exception("data error");
		}
		System.arraycopy(msg, 0, this.data, 0, length);
	}
	
	public void write(OutputStream os) throws Exception {
		byte pb[] = DataUtils.int2byte(protocol);
		if(this.length < 0 || this.length > LENGTH){
			throw new Exception("data error");
		}
		int dl = pb.length + length;
		byte lb[] = DataUtils.int2byte(dl);
		byte db[] = new byte[dl + 4];
		System.arraycopy(lb, 0, db, 0, 4);
		System.arraycopy(pb, 0, db, 4, 4);
		if(length > 0){
			System.arraycopy(data, 0, db, 8, length);
		}
		os.write(db, 0, db.length);
		pb = null;
		lb = null;
		db = null;
	}
	
	public void read(InputStream is) throws Exception {
		
		byte bl[] = new byte[4];
		
		int len = is.read(bl, 0, 4);
		
		if(len == -1){
			throw new Exception("socket close");
		} else if(len == 4) {
			
			len = DataUtils.byte2int(bl);
			
			bl = null;
			
			if(len >= 4){
				
				if(this.length < 0 || this.length > LENGTH){
					throw new Exception("data error");
				}
				
				long lastTime = System.currentTimeMillis();
				
				while(len > is.available()){
					if(System.currentTimeMillis() - lastTime > 15000){
						throw new Exception("socket read data error");
					}
					try{
						Thread.sleep(1000);
					}catch(Exception e){
					}
				}
				
				byte[] raw = new byte[len];
				is.read(raw, 0, len);
				byte pb[] = new byte[4];
				System.arraycopy(raw, 0, pb, 0, 4);
				protocol = DataUtils.byte2int(pb);
				length = raw.length - pb.length;
				data = new byte[length];
				System.arraycopy(raw, 4, data, 0, length);
				raw = null;
				pb = null;
				
			}
		}
	}

	public int getProtocol() {
		return protocol;
	}

	public void setProtocol(int protocol) {
		this.protocol = protocol;
	}

	public byte[] getData() {
		return data;
	}

	public void setData(byte[] data) {
		this.data = data;
	}

	public int getLength() {
		return length;
	}

	public void setLength(int length) {
		this.length = length;
	}
	
	public String getDataString(){
		return new String(data, 0, length);
	}
	
}
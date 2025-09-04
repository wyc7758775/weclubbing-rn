package com.vicpalm.core.util;

import java.io.BufferedInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.UnsupportedEncodingException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import android.util.Log;

import org.apache.http.HttpResponse;
import org.apache.http.NameValuePair;
import org.apache.http.client.entity.UrlEncodedFormEntity;
import org.apache.http.client.methods.HttpGet;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.impl.client.DefaultHttpClient;
import org.apache.http.message.BasicNameValuePair;
import org.apache.http.params.CoreConnectionPNames;
import org.apache.http.params.HttpParams;
import org.apache.http.util.EntityUtils;

import android.annotation.SuppressLint;
import android.os.Build;
import android.widget.Toast;

import com.vicpalm.core.handler.ErrorHandler;
import com.vicpalm.core.handler.JSONResultHandler;
import com.vicpalm.core.handler.ProgressHandler;
import com.vicpalm.core.handler.StatusHandler;

/**
 * http
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
@SuppressLint("DefaultLocale")
public class HttpUtils {
	
	/**
	 * 用户设备回话
	 */
	public static String ssdid = Build.SERIAL;
	
	/**
	 * 用户名
	 */
	public static String principal = null;
	
	/**
	 * 摘要key
	 */
	public static String digestKey = null;
	
	private static final String USERAGENTK = "http.useragent";
	
	private static final String VERSION_INFO = "Android " + Build.VERSION.RELEASE + " " + Build.MODEL;
	
	private static final String USERAGENTV = System.getProperty("os.name") + ";" + VERSION_INFO + ";vicpalm/" + HttpUtils.class.getSimpleName();
	
	/**
	 * 
	 * @param errorHandler
	 * @param code
	 * @param message
	 */
	private static void errorProcess(final ErrorHandler errorHandler, String code, String message){
		try{
			if(errorHandler != null){
				errorHandler.error(code, message);
			}
		}catch(OutOfMemoryError oe){
		}catch(RuntimeException re){
		}catch(Exception e){
		}
	}

	/**
	 * 重置Map
	 * @param method
	 * @param params
	 * @param digest
	 * @return
	 */
	private static Map<String, Object> reset(String method, Map<String, Object> params, boolean digest){
		if(params == null){
			params = new HashMap<String, Object>();
		}
		if(method != null && !"GET".equals(method.toUpperCase()) && !"POST".equals(method.toUpperCase())){
			params.put("_method",method);
		}
		if(digest && principal != null && principal.length() > 0 && digestKey != null && digestKey.length() > 0){
			String timestamp = "" + new Date().getTime();
			String nonce = StringUtils.random();
			params.put("nonce", nonce);
			params.put("timestamp", timestamp);
			params.put("principal", principal);
			params.put("ssdid", ssdid);
			params.put("digest", DigestUtils.digest(digestKey, params));
		}
		return params;
	}

	/**
	 * 转 url
	 * @param url
	 * @param params
	 * @param digest
	 * @return
	 */
	private static String toUrl(String url, Map<String, Object> params, boolean digest){
		params = reset("GET", params, digest);
		StringBuilder sb = new StringBuilder(url);
		if(!url.contains("?")){
			sb.append('?');
		} else {
			sb.append('&');
		}
		for(Map.Entry<String, Object> entry : params.entrySet()){
			try {
				sb.append(entry.getKey()).append('=').append(URLEncoder.encode(entry.getValue().toString(),"UTF-8")).append('&');
			} catch (UnsupportedEncodingException e) {
			}
		}
		String u = sb.toString();
		if(u.endsWith("&")){
			u = u.substring(0, u.length() - 1);
		}
		if(u.endsWith("?")){
			u = u.substring(0, u.length() - 1);
		}
		return u;
	}

	/**
	 * GET
	 * @param url
	 * @return
	 * @throws Exception
	 */
	public static String GET(String url) throws Exception {
		return GET(url, true);
	}

	/**
	 * GET
	 * @param url
	 * @param digest
	 * @return
	 * @throws Exception
	 */
	public static String GET(String url, boolean digest) throws Exception {
		return GET(url, null, true);
	}
	
	/**
	 * GET
	 * @param url
	 * @param params
	 */
	public static String GET(final String url, final Map<String, Object> params) throws Exception {
		return GET(url, params, true);
	}
	
	/**
	 * GET
	 * @param url
	 * @param params
	 * @param digest
	 */
	public static String GET(final String url, final Map<String, Object> params, boolean digest) throws Exception {
		String retSrc = null;
		HttpGet request = new HttpGet(toUrl(url, params, digest));
		DefaultHttpClient client = new DefaultHttpClient();
		HttpParams httpParams = client.getParams();
		httpParams.setParameter(CoreConnectionPNames.CONNECTION_TIMEOUT, 10000);
		if(digest){
			httpParams.setParameter(USERAGENTK, USERAGENTV);
		}
		HttpResponse httpResponse = client.execute(request);
		retSrc = EntityUtils.toString(httpResponse.getEntity());
		return retSrc;
	}

	/**
	 * GET
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void GET(String url, Map<String, Object> params, JSONResultHandler handler){
		GET(url, params, handler, true);
	}

	/**
	 * GET
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void GET(final String url, final Map<String, Object> params, final JSONResultHandler handler, final boolean digest){
		new Thread(){
			@Override
			public void run() {
				try{
					String retSrc = GET(url, params, digest);
					if(handler != null){
						handler.handler("get", retSrc);
					}
					retSrc = null;
				} catch (OutOfMemoryError oe){
					errorProcess(handler, "core.get.error1", "core.get.error11");
				} catch (RuntimeException re){
					errorProcess(handler, "core.get.error2", "core.get.error22");
				} catch (Exception e){
					errorProcess(handler, "core.get.error3", "core.get.error33");
				}
			}
		}.start();
	}

	/**
	 * 获取文件
	 * @param path
	 * @param savepath
	 * @param bakext
	 * @param progressHandler
	 * @param statusHandler
	 * @throws Exception
	 */
	public static boolean GET(String path, String savepath, String bakext, ProgressHandler progressHandler, StatusHandler statusHandler, boolean digest) throws Exception {
		return GET(path, new File(savepath), bakext, progressHandler, statusHandler);
	}
	
	/**
	 * 获取文件
	 * @param path
	 * @param save
	 * @param bakext
	 * @param progressHandler
	 * @param statusHandler
	 * @throws Exception
	 */
	public static boolean GET(String path, File save, String bakext, ProgressHandler progressHandler, StatusHandler statusHandler) throws Exception {
		boolean get_status = true;
		File p = save.getParentFile();
		p.mkdirs();
		if(bakext != null && bakext.length() > 0){
			File save_bak = new File(save.getAbsolutePath() + bakext);
			FileOutputStream fos = new FileOutputStream(save_bak);
			fos.close();
		}
		URL url = new URL(path);
		HttpURLConnection conn = (HttpURLConnection) url.openConnection();
		conn.setConnectTimeout(10000);
		conn.setUseCaches(false);
		int max = conn.getContentLength();
		InputStream is = conn.getInputStream();
		if(max < 0){
			max = is.available();
		}
		if(progressHandler != null){
			progressHandler.progress(0, max);
		}
		FileOutputStream fos = new FileOutputStream(save);
		BufferedInputStream bis = new BufferedInputStream(is);
		byte[] buffer = new byte[1024];
		int len;
		int total = 0;
		int last = 0;
		if(statusHandler != null){
			statusHandler.status(true);
		}
		while ((len = bis.read(buffer)) != -1) {
		    //提到前面去
            fos.write(buffer, 0, len);
            total += len;
            if(progressHandler != null){
                if(last != total){
                    last = total;
                    progressHandler.progress(total, max);
                }

            }
			if(statusHandler != null && statusHandler.isCancel()){
				get_status = false;
				break;
			}

		}
		fos.close();
		bis.close();
		is.close();


		if(get_status == false){
			save.delete();
		}

		if(progressHandler != null && get_status == true){
            Log.d("progressHandler", "max=="+max);
            progressHandler.progress(max, max);
        }

		if(bakext != null && bakext.length() > 0){
			File save_bak = new File(save.getAbsolutePath() + bakext);
			save_bak.delete();
		}

		return get_status;
	}

	/**
	 * Map 转 list
	 * @param method
	 * @param p
	 * @return
	 */
	private static List<NameValuePair> toList(String method, Map<String, Object> p, boolean digest){
		Map<String, Object> params = reset(method, p, digest);
		List<NameValuePair> paramList = new ArrayList<NameValuePair>();
		for(Map.Entry<String, Object> entry : params.entrySet()){
			String key = entry.getKey();
			String value = entry.getValue() == null ? null : entry.getValue().toString();
			paramList.add(new BasicNameValuePair(key,value));
		}
		return paramList;
	}
	
	/**
	 * POST
	 * @param method
	 * @param url
	 * @param params
	 * @param digest
	 * @return
	 */
	private static String RESTFUL(String url, Map<String, Object> params, String method, boolean digest) throws Exception {
		HttpPost request = new HttpPost(url);
		DefaultHttpClient client = new DefaultHttpClient();
		HttpParams httpParams = client.getParams();
		httpParams.setParameter(CoreConnectionPNames.CONNECTION_TIMEOUT, 10000);
		if(digest){
			httpParams.setParameter(USERAGENTK, USERAGENTV);
		}
		List<NameValuePair> paramList = toList(method, params, digest);
		request.setEntity(new UrlEncodedFormEntity(paramList,"UTF-8"));
		HttpResponse httpResponse = client.execute(request);
		return EntityUtils.toString(httpResponse.getEntity());
	}
	/**
	 * 提交
	 * @param url
	 * @param params
	 * @param method
	 * @param handler
	 */
	private static void RESTFUL(final String url, final Map<String, Object> params, final String method, final JSONResultHandler handler, final boolean digest){
		new Thread(){
			@Override
			public void run() {
				try{
					String retSrc = RESTFUL(url, params, method, digest);
					if(handler != null){
						handler.handler("post", retSrc);
					}
					retSrc = null;
				}catch(OutOfMemoryError oe){
					errorProcess(handler, "core.post.error", "core.post.error");
				} catch(Exception e){
					errorProcess(handler, "core.post.error", "core.post.error");
				}
			}
		}.start();
	}

	/**
	 * POST 提交
	 * @param url
	 * @param params
	 */
	public static void POST(String url, Map<String, Object> params){
		RESTFUL(url, params, "POST", null, true);
	}

	/**
	 * POST 提交
	 * @param url
	 * @param params
	 * @param digest
	 */
	public static void POST(String url, Map<String, Object> params, boolean digest){
		RESTFUL(url, params, "POST", null, digest);
	}

	/**
	 * POST 提交
	 * @param url
	 * @param params
	 * @param handler
	 */
	public static void POST(String url, Map<String, Object> params, JSONResultHandler handler){
		RESTFUL(url, params, "POST", handler, true);
	}

	/**
	 * POST 提交
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void POST(String url, Map<String, Object> params, JSONResultHandler handler, boolean digest){
		RESTFUL(url, params, "POST", handler, digest);
	}

	/**
	 * PUT 提交
	 * @param url
	 * @param params
	 */
	public static void PUT(String url, Map<String, Object> params){
		RESTFUL(url, params, "PUT", null, true);
	}

	/**
	 * PUT 提交
	 * @param url
	 * @param params
	 * @param digest
	 */
	public static void PUT(String url, Map<String, Object> params, boolean digest){
		RESTFUL(url, params, "PUT", null, digest);
	}


	/**
	 * PUT 提交
	 * @param url
	 * @param params
	 * @param handler
	 */
	public static void PUT(String url, Map<String, Object> params, JSONResultHandler handler){
		RESTFUL(url, params, "PUT", handler, true);
	}

	/**
	 * PUT 提交
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void PUT(String url, Map<String, Object> params, JSONResultHandler handler, boolean digest){
		RESTFUL(url, params, "PUT", handler, digest);
	}
	
	/**
	 * PATCH 提交
	 * @param url
	 * @param params
	 */
	public static void PATCH(String url, Map<String, Object> params){
		RESTFUL(url, params, "PATCH", null, true);
	}
	
	/**
	 * PATCH 提交
	 * @param url
	 * @param params
	 * @param digest
	 */
	public static void PATCH(String url, Map<String, Object> params, boolean digest){
		RESTFUL(url, params, "PATCH", null, digest);
	}

	/**
	 * PATCH 提交
	 * @param url
	 * @param params
	 * @param handler
	 */
	public static void PATCH(String url, Map<String, Object> params, JSONResultHandler handler){
		RESTFUL(url, params, "PATCH", handler, true);
	}

	/**
	 * PATCH 提交
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void PATCH(String url, Map<String, Object> params, JSONResultHandler handler, boolean digest){
		RESTFUL(url, params, "PATCH", handler, digest);
	}

	/**
	 * DELETE 提交
	 * @param url
	 * @param params
	 */
	public static void DELETE(String url, Map<String, Object> params){
		RESTFUL(url, params, "DELETE", null, true);
	}

	/**
	 * DELETE 提交
	 * @param url
	 * @param params
	 * @param digest
	 */
	public static void DELETE(String url, Map<String, Object> params, boolean digest){
		RESTFUL(url, params, "DELETE", null, digest);
	}

	/**
	 * DELETE 提交
	 * @param url
	 * @param params
	 * @param handler
	 */
	public static void DELETE(String url, Map<String, Object> params, JSONResultHandler handler){
		RESTFUL(url, params, "DELETE", handler, true);
	}

	/**
	 * DELETE 提交
	 * @param url
	 * @param params
	 * @param handler
	 * @param digest
	 */
	public static void DELETE(String url, Map<String, Object> params, JSONResultHandler handler, boolean digest){
		RESTFUL(url, params, "DELETE", handler, digest);
	}

	/**
	 * http post文件 获取jsonobject对象
	 * @param url
	 * @param p
	 * @param file
	 * @param handler
	 */
	public static void POST(final String url, final Map<String, Object> p, final File file, final JSONResultHandler handler){
		POST(url, p, file, handler, true);
	}

	/**
	 * http post文件 获取jsonobject对象
	 * @param url
	 * @param p
	 * @param file
	 * @param handler
	 * @param digest
	 */
	public static void POST(final String url, final Map<String, Object> p, final File file, final JSONResultHandler handler, final boolean digest){
		new Thread(){
			@Override
			public void run() {
				try{
					String BOUNDARY = UUID.randomUUID().toString();
					String PREFIX = "--", LINE_END = "\r\n";
					String CONTENT_TYPE = "multipart/form-data";
					URL request = new URL(url);
					HttpURLConnection conn = (HttpURLConnection)request.openConnection();
					conn.setReadTimeout(120000);
					conn.setConnectTimeout(120000);
					conn.setDoInput(true);
					conn.setDoOutput(true);
					conn.setUseCaches(false);
					conn.setRequestMethod("POST");
					conn.setRequestProperty("Charset", "utf-8");
					conn.setRequestProperty("connection", "keep-alive");
					conn.setRequestProperty("Content-Type", CONTENT_TYPE + ";boundary="+ BOUNDARY);
					if (file != null) {
						Map<String, Object> params = reset("POST", p, digest);
						StringBuffer sb = new StringBuffer();
						for(Map.Entry<String, Object> entry : params.entrySet()){
							sb.append(PREFIX);
							sb.append(BOUNDARY);
							sb.append(LINE_END);
							sb.append("Content-Disposition: form-data; name=\"" + entry.getKey() + "\";" + LINE_END);
							sb.append("Content-Type: text/plain; charset=UTF-8" + LINE_END);
							sb.append("Content-Transfer-Encoding: 8bit" + LINE_END);
							sb.append(LINE_END);
							sb.append(entry.getValue().toString());
							sb.append(LINE_END);
						}
						DataOutputStream dos = new DataOutputStream(conn.getOutputStream());
						sb.append(PREFIX);
						sb.append(BOUNDARY);
						sb.append(LINE_END);
						sb.append("Content-Disposition: form-data; name=\"file\"; filename=\""+ file.getName() + "\"" + LINE_END);
						sb.append("Content-Type: application/octet-stream; charset=UTF-8" + LINE_END);
						sb.append(LINE_END);
						dos.write(sb.toString().getBytes());
						InputStream is = new FileInputStream(file);
						byte[] bytes = new byte[1024];
						int len = 0;
						while ((len = is.read(bytes)) != -1) {
							dos.write(bytes, 0, len);
						}
						is.close();
						dos.write(LINE_END.getBytes());
						byte[] end_data = (PREFIX + BOUNDARY + PREFIX + LINE_END).getBytes();
						dos.write(end_data);
						dos.flush();
						dos.close();
						int res = conn.getResponseCode();
						if (res == 200) {
							InputStream input = conn.getInputStream();
							StringBuffer sb1 = new StringBuffer();
							int ss;
							while ((ss = input.read()) != -1) {
								sb1.append((char) ss);
							}
							if(handler != null){
								handler.handler("post", sb1.toString());
							}
							sb1 = null;
							input = null;
						} else {
							errorProcess(handler, "core.post.error", "core.post.error");
						}
						end_data = null;
						bytes = null;
						dos = null;
						sb = null;
					}
				}catch(OutOfMemoryError oe){
					errorProcess(handler, "core.post.error", "core.post.error");
				} catch(Exception e){
					errorProcess(handler, "core.post.error", "core.post.error");
				}
			}
		}.start();
	}
	
	/**
     * 解析出url请求的路径，包括页面
     * @param strURL url地址
     * @return url路径
     */
    public static String UrlPage(String strURL) {
    	String strPage=null;
    	String[] arrSplit=null;
    	strURL=strURL.trim().toLowerCase();
    	arrSplit=strURL.split("[?]");
    	if(strURL.length()>0) {
          if(arrSplit.length>1) {
          	if(arrSplit[0]!=null) {
            	strPage=arrSplit[0];
          	}
          }
    	}
    	return strPage;   
    }
    
    /**
     * 去掉url中的路径，留下请求参数部分
     * @param strURL url地址
     * @return url请求参数部分
     */
	private static String TruncateUrlPage(String strURL) {
    	String strAllParam=null;
    	String[] arrSplit=null;
    	
    	strURL=strURL.trim();
    	arrSplit=strURL.split("[?]");
    	if(strURL.length()>1) {
        	if(arrSplit.length>1) {
            	if(arrSplit[1]!=null) {
                	strAllParam=arrSplit[1];
             	}
        	}
    	}
    	return strAllParam;   
    }
    
    /**
     * 解析出url参数中的键值对
     * 如 "index.jsp?Action=del&id=123"，解析出Action:del,id:123存入map中
     * @param URL  url地址
     * @return  url请求参数部分
     */
    @SuppressWarnings({ "rawtypes", "unchecked" })
	public static Map<String, ?> URLRequest(String URL) {
    	Map<String, Object> mapRequest = new HashMap<String, Object>();
    	String[] arrSplit=null;
	    String strUrlParam = TruncateUrlPage(URL);
	    if(strUrlParam == null) {
	        return mapRequest;
	    }
	    arrSplit=strUrlParam.split("[&]");
	    for(String strSplit:arrSplit) {
	    	String[] arrSplitEqual=null;
	    	arrSplitEqual= strSplit.split("[=]");
	    	//解析出键值
	    	if(arrSplitEqual.length>1){
	        	//正确解析
	    		List l = (List)mapRequest.get(arrSplitEqual[0]);
	    		if(l == null){
	    			l = new ArrayList<String>();
	    		}
	    		l.add(arrSplitEqual[1]);
	        	mapRequest.put(arrSplitEqual[0], l);
	        } else {
	        	if(arrSplitEqual[0] != "") {
	        		//只有参数没有值，不加入
	        		List l = (List)mapRequest.get(arrSplitEqual[0]);
		    		if(l == null){
		    			l = new ArrayList<String>();
		    		}
		    		l.add("");
		        	mapRequest.put(arrSplitEqual[0], l);    
	        	}
	        }
	    }   
	    return mapRequest;   
    }
    
}
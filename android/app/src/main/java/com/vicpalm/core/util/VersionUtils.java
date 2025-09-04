package com.vicpalm.core.util;
import java.io.File;
import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.json.JSONObject;
import android.util.Log;

import com.vicpalm.core.UI;
import com.vicpalm.core.handler.JSONObjectHandler;
import com.vicpalm.core.handler.ProcessHandler;
import com.vicpalm.core.handler.ProgressHandler;
import com.vicpalm.core.widget.AppUploadDialog;
import com.weclubbing.R;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.support.v4.content.FileProvider;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.RemoteViews;
import android.widget.TextView;
import android.widget.Toast;
import com.tbruyelle.rxpermissions2.RxPermissions;
import io.reactivex.functions.Consumer;
import android.provider.Settings;
import android.Manifest;


/**
 * 版本更新检查
 * Created by YMCHINA WEB TOOL GENERATOR on 2017/1/19.
 */

public class VersionUtils {

	private static UI ui = new UI();

	private static Notification notification = null;
	private static NotificationManager manager = null;

	private static NotificationUtils notificationUtils = null;

	private static List<Integer> s2l(String ver){
		List<Integer> l = new ArrayList<Integer>();
		String va[] = ver.split("\\.");
		for(String v : va){
			if(v == null){
				v = "";
			}
			v = v.trim();
			if(v.length() > 0){
				int vi = 0;
				try{
					vi = Integer.parseInt(v);
				} catch(Exception e){
				}
				if(vi >= 0){
					l.add(vi);
				}
			}
		}
		l.add(0);
		l.add(0);
		l.add(0);
		l.add(0);
		return l;
	}

	/**
	 * cur 是否是 ver 的 新版本
	 * @param cur
	 * @param ver
	 * @return
	 */
	private static boolean newVersion(String cur, String ver){
        boolean isnew = false;
        List<Integer> cl = s2l(cur);
    	List<Integer> vl = s2l(ver);
        for(int index = 0; index < 4; index++){
        	int cv = cl.get(index);
        	int vv = vl.get(index);
        	if(cv > vv){
                break;
            } else if(cv < vv){
                isnew = true;
                break;
            }
        }
        return isnew;
	}
	
	
	/**
	 * cur 是否是 ver 的 新版本
	 * @param cur
	 * @param ver
	 * @return
	 */
	private static boolean backVersion(String cur, String ver){
        boolean isnew = false;
        List<Integer> cl = s2l(cur);
    	List<Integer> vl = s2l(ver);
        for(int index = 0; index < 4; index++){
        	int cv = cl.get(index);
        	int vv = vl.get(index);
        	if(cv > vv){
				isnew = false;
                break;
            } else if(cv < vv){
                isnew = true;
                break;
            } else if(cv == vv){
				//如果相等继续判断
				isnew = true;
			}
        }
        return isnew;
	}

	/**
	 * 转 url
	 * @param url
	 * @param params
	 * @param digest
	 * @return
	 */
	private static String toUrl(String url, Map<String, Object> params){
		if(params == null){
			params = new HashMap<String, Object>();
		}
		StringBuilder sb = new StringBuilder(url);
		if(!url.contains("?")){
			sb.append('?');
		} else {
			sb.append('&');
		}
		for(Map.Entry<String, Object> entry : params.entrySet()){
			try {
				sb.append(entry.getKey()).append('=').append(URLEncoder.encode(entry.getValue().toString(),"UTF-8")).append('&');
			} catch (Exception e) {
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
	 * 检查
	 * @param activity
	 * @param url
	 * @param title
	 * @param yes
	 * @param no
	 * @param download
	 * @param downloadError
	 * @param icon
	 * @param layout
	 * @param pb
	 * @param tv
	 * @param name
	 * @param apk
	 */
	public static void check(
			final Activity activity,
			final String url,
			final String baseDownloadUrl,
			final int title,
			final int yes,
			final int no,
			final int download,
			final int downloadError,
			final int notNew,
			final int error,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk,
			final boolean tips){
		check(activity, url, baseDownloadUrl, title, yes, no, download, downloadError, notNew, error, icon, layout, pb, tv, name, apk, tips, "channel");
	}

	/**
	 * 检查
	 * @param activity
	 * @param url
	 * @param title
	 * @param yes
	 * @param no
	 * @param download
	 * @param downloadError
	 * @param icon
	 * @param layout
	 * @param pb
	 * @param tv
	 * @param name
	 * @param apk
	 */
	public static void check(
			final Activity activity,
			final String url,
			final String baseDownloadUrl,
			final int title,
			final int yes,
			final int no,
			final int download,
			final int downloadError,
			final int notNew,
			final int error,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk,
			final boolean tips,
			final String channelKey){
		if(activity == null){
		    return;
		}

		final String stitle = activity.getResources().getString(title);
		final String syes = activity.getResources().getString(yes);
		final String sno = activity.getResources().getString(no);
		final String sdownload = activity.getResources().getString(download);
		final String sdownloadError = activity.getResources().getString(downloadError);
		final String snotNew = activity.getResources().getString(notNew);
		final String serror = activity.getResources().getString(error);

		String cur = "0.0";
		try{
			PackageManager packageManager = activity.getPackageManager();
			PackageInfo packInfo = packageManager.getPackageInfo(activity.getPackageName(),0);
			cur = packInfo.versionName;
		}catch(Exception ce){
		}
		String channel = null;
		try{
			ApplicationInfo info = activity.getPackageManager().getApplicationInfo(activity.getPackageName(), PackageManager.GET_META_DATA);
			channel = info.metaData.getString(channelKey);
		}catch(Exception ce){
			channel = null;
		}
		final String fcur = cur;
		Map<String, Object> params = new HashMap<String, Object>();
		params.put("version", fcur);
		params.put("channel", channel);
		HttpUtils.GET(
				toUrl(url, params),
				null,
				new JSONObjectHandler() {
					@Override
					public void handler(boolean result, String code, String msg, JSONObject data) throws Exception {
						// TODO Auto-generated method stub
						String version = data.getString("version");
						String minVersion = "";
						if(data.has("minVersion")){
						    minVersion = data.getString("minVersion");
						}
						String content = null;
						try{
							content= data.getString("description");
						}catch(Exception ce){
						}
						if(content == null){
							content = "";
						}
						content = version + "\n" + content;
						content = content.trim();
						if(newVersion(fcur, version)){
							String downloadUrl = data.getString("url");
							if(!downloadUrl.startsWith("http://") && !downloadUrl.startsWith("https://")){
								String p = "/";
								if(baseDownloadUrl.endsWith("/") || downloadUrl.endsWith("/")){
									p = "";
								}
								downloadUrl = baseDownloadUrl + p + downloadUrl;
							}




							//如果低于限制的最低版本，强制更新
							if(minVersion != null && minVersion != ""){
							    if(newVersion(fcur, minVersion)){
                                    content = "由于您当前版本过低，请您更新版本后使用！" + "\n" + content;
                                    updateLock(activity, downloadUrl, content, version, stitle, syes, sno, sdownload, sdownloadError, icon, layout, pb, tv, name, apk);
                                }else {
                                    update(activity, downloadUrl, content, version, stitle, syes, sno, sdownload, sdownloadError, icon, layout, pb, tv, name, apk);
                                }
							}else{
							    update(activity, downloadUrl, content, version, stitle, syes, sno, sdownload, sdownloadError, icon, layout, pb, tv, name, apk);
							}
						} else {
							if(tips){
								ui.handler("check notnew", new ProcessHandler() {
									@Override
									public void process() {
										// TODO Auto-generated method stub
										Toast.makeText(activity, snotNew, Toast.LENGTH_LONG).show();
									}
								});
							}
						}
					}

					@Override
					public void error(String resultCode, String msg) {
						if(tips){
							ui.handler("check error", new ProcessHandler() {
								@Override
								public void process() {
									Toast.makeText(activity, serror, Toast.LENGTH_LONG).show();
								}
							});
						}
					}
				}
		);
	}

	
	
	/**
	 * 检查
	 * @param activity
	 * @param url
	 * @param title
	 * @param yes
	 * @param no
	 * @param download
	 * @param downloadError
	 * @param icon
	 * @param layout
	 * @param pb
	 * @param tv
	 * @param name
	 * @param apk
	 */
	public static void checkExperience(
			final Activity activity,
			final String url,
			final String baseDownloadUrl,
			final int title,
			final int yes,
			final int no,
			final int download,
			final int downloadError,
			final int notNew,
			final int error,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk,
			final boolean tips,
			final String version,
			final String channelKey){

        if(activity == null){
            return;
        }
		final String stitle = activity.getResources().getString(title);
		final String syes = activity.getResources().getString(yes);
		final String sno = activity.getResources().getString(no);
		final String sdownload = activity.getResources().getString(download);
		final String sdownloadError = activity.getResources().getString(downloadError);
		final String snotNew = activity.getResources().getString(notNew);
		final String serror = activity.getResources().getString(error);

		String cur = "0.0";
		//默认传一个version进来
		if(version != null){
			cur = version;
		}else{
			try{
			PackageManager packageManager = activity.getPackageManager();
			PackageInfo packInfo = packageManager.getPackageInfo(activity.getPackageName(),0);
			cur = packInfo.versionName;
				}catch(Exception ce){
			}
		}
		String channel = null;
		try{
			ApplicationInfo info = activity.getPackageManager().getApplicationInfo(activity.getPackageName(), PackageManager.GET_META_DATA);
			channel = info.metaData.getString(channelKey);
		}catch(Exception ce){
			channel = null;
		}
		final String fcur = cur;
		Map<String, Object> params = new HashMap<String, Object>();
		params.put("version", fcur);
		params.put("channel", channel);
		HttpUtils.GET(
				toUrl(url, params),
				null,
				new JSONObjectHandler() {
					@Override
					public void handler(boolean result, String code, String msg, JSONObject data) throws Exception {
						// TODO Auto-generated method stub
						String version = data.getString("version");
						String content = null;
						try{
							content= data.getString("description");
						}catch(Exception ce){
						}
						if(content == null){
							content = "";
						}
						content = version + "\n" + content;
						content = content.trim();
						if(newVersion(fcur, version)){
							String downloadUrl = data.getString("url");
							if(!downloadUrl.startsWith("http://") && !downloadUrl.startsWith("https://")){
								String p = "/";
								if(baseDownloadUrl.endsWith("/") || downloadUrl.endsWith("/")){
									p = "";
								}
								downloadUrl = baseDownloadUrl + p + downloadUrl;
							}
							update(activity, downloadUrl, content, version, stitle, syes, sno, sdownload, sdownloadError, icon, layout, pb, tv, name, apk);
						} else {
							if(tips){
								ui.handler("check notnew", new ProcessHandler() {
									@Override
									public void process() {
										// TODO Auto-generated method stub
										Toast.makeText(activity, snotNew, Toast.LENGTH_LONG).show();
									}
								});
							}
						}
					}

					@Override
					public void error(String resultCode, String msg) {
						if(tips){
							ui.handler("check error", new ProcessHandler() {
								@Override
								public void process() {
									Toast.makeText(activity, serror, Toast.LENGTH_LONG).show();
								}
							});
						}
					}
				}
		);
	}
	
	
	
	/**
	 * 检查
	 * @param activity
	 * @param url
	 * @param title
	 * @param yes
	 * @param no
	 * @param download
	 * @param downloadError
	 * @param icon
	 * @param layout
	 * @param pb
	 * @param tv
	 * @param name
	 * @param apk
	 */
	public static void checkExperienceBack(
			final Activity activity,
			final String url,
			final String baseDownloadUrl,
			final int title,
			final int yes,
			final int no,
			final int download,
			final int downloadError,
			final int notNew,
			final int error,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk,
			final boolean tips,
			final String channelKey){

        if(activity == null){
            return;
        }
		final String stitle = activity.getResources().getString(title);
		final String syes = activity.getResources().getString(yes);
		final String sno = activity.getResources().getString(no);
		final String sdownload = activity.getResources().getString(download);
		final String sdownloadError = activity.getResources().getString(downloadError);
		final String snotNew = activity.getResources().getString(notNew);
		final String serror = activity.getResources().getString(error);

		String cur = "0.0";
		try{
			PackageManager packageManager = activity.getPackageManager();
			PackageInfo packInfo = packageManager.getPackageInfo(activity.getPackageName(),0);
			cur = packInfo.versionName;
		}catch(Exception ce){
		}
		String channel = null;
		try{
			ApplicationInfo info = activity.getPackageManager().getApplicationInfo(activity.getPackageName(), PackageManager.GET_META_DATA);
			channel = info.metaData.getString(channelKey);
		}catch(Exception ce){
			channel = null;
		}
		final String fcur = cur;
		Map<String, Object> params = new HashMap<String, Object>();
		params.put("version", fcur);
		params.put("channel", channel);
		HttpUtils.GET(
				toUrl(url, params),
				null,
				new JSONObjectHandler() {
					@Override
					public void handler(boolean result, String code, String msg, JSONObject data) throws Exception {
						// TODO Auto-generated method stub
						String version = data.getString("version");
						String content = null;
						try{
							content= data.getString("description");
						}catch(Exception ce){
						}
						if(content == null){
							content = "";
						}
						content = version + "\n" + content;
						content = content.trim();
						if(backVersion(fcur, version)){
							String downloadUrl = data.getString("url");
							if(!downloadUrl.startsWith("http://") && !downloadUrl.startsWith("https://")){
								String p = "/";
								if(baseDownloadUrl.endsWith("/") || downloadUrl.endsWith("/")){
									p = "";
								}
								downloadUrl = baseDownloadUrl + p + downloadUrl;
							}
							update(activity, downloadUrl, content, version, stitle, syes, sno, sdownload, sdownloadError, icon, layout, pb, tv, name, apk);
						} else {
							if(tips){
								ui.handler("check notnew", new ProcessHandler() {
									@Override
									public void process() {
										// TODO Auto-generated method stub
										Toast.makeText(activity, snotNew, Toast.LENGTH_LONG).show();
									}
								});
							}
						}
					}

					@Override
					public void error(String resultCode, String msg) {
						if(tips){
							ui.handler("check error", new ProcessHandler() {
								@Override
								public void process() {
									Toast.makeText(activity, serror, Toast.LENGTH_LONG).show();
								}
							});
						}
					}
				}
		);
	}
	
	/**
	 * 检查
	 * @param activity
	 * @param channelKey
	 */
	public static String checkChannel(final Activity activity,final String channelKey){
		String channel = null;
		try{
			ApplicationInfo info = activity.getPackageManager().getApplicationInfo(activity.getPackageName(), PackageManager.GET_META_DATA);
			channel = info.metaData.getString(channelKey);
		}catch(Exception ce){
			channel = null;
		}
		
		return channel;
	}
	
	/**
	 * 更新
	 * @param activity
	 * @param url
	 * @param desc
	 * @param version
	 * @param title
	 * @param yes
	 * @param no
	 * @param download
	 * @param downloadError
	 * @param icon
	 * @param layout
	 * @param pb
	 * @param tv
	 * @param name
	 * @param apk
	 */
	private static void update(
			final Activity activity,
			final String url,
			final String desc,
			final String version,
			final String title,
			final String yes,
			final String no,
			final String download,
			final String downloadError,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk) {
		ui.handler("update",
				new ProcessHandler(){
					@Override
					public void process() {

						AppUploadDialog.Builder builder = new AppUploadDialog.Builder(activity, true);
						builder.setMessage(desc+"");
						builder.setVersion("版本更新"+version);
						builder.setApkSize("新版本大小：");
						builder.setOkUpload("确定", new DialogInterface.OnClickListener() {
							public void onClick(DialogInterface dialog, int which) {
								//dialog.dismiss();
								//testRequest(activity, url, download, downloadError, icon, layout, pb, tv, name, apk, null, null);
								downLoadApk(activity, url, download, downloadError, icon, layout, pb, tv, name, apk, null);
							}
						});

						builder.setClose(
								new DialogInterface.OnClickListener() {
									public void onClick(DialogInterface dialog, int which) {
										dialog.dismiss();
									}
								});
						builder.create().show();
					}
				}
		);
	}

    //强制更新
	private static void updateLock(
    			final Activity activity,
    			final String url,
    			final String desc,
    			final String version,
    			final String title,
    			final String yes,
    			final String no,
    			final String download,
    			final String downloadError,
    			final int icon,
    			final int layout,
    			final int pb,
    			final int tv,
    			final int name,
    			final String apk) {
    		ui.handler("update",
    				new ProcessHandler(){
    					@Override
    					public void process() {

    						AppUploadDialog.Builder builder = new AppUploadDialog.Builder(activity, false);
    						builder.setMessage(desc+"");
    						builder.setVersion("版本更新"+version);
    						builder.setApkSize("新版本大小：");
    						builder.setOkUpload("确定", new DialogInterface.OnClickListener() {
    							public void onClick(DialogInterface dialog, int which) {
    								//dialog.dismiss();
    								downLoadApk(activity, url, download, downloadError, icon, layout, pb, tv, name, apk, builder);
    								//testRequest(activity, url, download, downloadError, icon, layout, pb, tv, name, apk, builder, dialog);
    							}
    						});

                            //监听安装
                            builder.setInstall(new DialogInterface.OnClickListener() {
                                public void onClick(DialogInterface dialog, int which) {
                                    installApk(activity ,new File(apk));
                                }
                            });


    						builder.setClose(
    								new DialogInterface.OnClickListener() {
    									public void onClick(DialogInterface dialog, int which) {
    										dialog.dismiss();
    									}
    								});
    						builder.create().show();
    					}
    				}
    		);
    	}


	/**
	 * 从服务器中下载APK
	 */
	private static void downLoadApk(
			final Activity activity,
			final String url,
			final String download,
			final String downloadError,
			final int icon,
			final int layout,
			final int pb,
			final int tv,
			final int name,
			final String apk,
			AppUploadDialog.Builder builder) {
		notification = new Notification();
		notification.icon = icon;
		notification.contentView = new RemoteViews(activity.getPackageName(), layout);
		notification.contentView.setProgressBar(pb, 100, 0, true);
		notification.contentView.setTextViewText(tv, download + "0%");
		notification.contentIntent = PendingIntent.getActivity(activity, name, new Intent(),PendingIntent.FLAG_UPDATE_CURRENT);
		manager = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);

		notificationUtils = new NotificationUtils(activity);

		downLoadApkRetry(activity, url, download, downloadError, pb, tv, apk, builder);
	}
	
	private static void downLoadApkRetry(
			final Activity activity,
			final String url,
			final String download,
			final String downloadError,
			final int pb,
			final int tv,
			final String apk,
			AppUploadDialog.Builder builder){
			ui.handler(
				new ProcessHandler() {
					@Override
					public void process() {
						boolean status = false;
						try {
							status = HttpUtils.GET(
									url,
									new File(apk),
									null,
									new ProgressHandler() {
										@Override
										public void progress(final int progress, final int max) {
											ui.handler("update_notification", new ProcessHandler() {
												@Override
												public void process() {
													// TODO Auto-generated method stub
													int pc = (int)(100.0 * progress / max);
													//判断是否大于26
													notificationUtils.sendNotification("下载安装包",download + pc + "%",apk, pc);
                                                    if(builder != null){
                                                        builder.setProgress(pc);
                                                    }
													//notificationUtils.updateProgress(pc);

												}
											});
										}
									},
									null);

						} catch (Exception e) {
						}
						if(status){
							try {
								Thread.sleep(2000);
							} catch (Exception e) {
							}
							installApk(activity ,new File(apk));
						} else {
							try {
								Thread.sleep(5000);
							} catch (Exception e) {
							}
							downLoadApkRetry(activity, url, download, downloadError, pb, tv, apk, builder);
						}
					}
				},
				null
		);
	}

	/**
	 * 安装apk
	 * @param file
	 */
	private static void installApk(Activity activity, File file) {
		Intent intent = new Intent();
		intent.setAction(Intent.ACTION_VIEW);
		if (Build.VERSION.SDK_INT >= 24) {
			//参数1 上下文；参数2 Provider主机地址 authorities 和配置文件中保持一致 ；参数3  共享的文件
			Uri apkUri = FileProvider.getUriForFile(activity, "com.weclubbing.provider", file);
			intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
			intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
			intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
		} else {
			intent.setDataAndType(Uri.fromFile(file), "application/vnd.android.package-archive");
		}
		activity.startActivity(intent);
		//activity.finish();
	}


	public static void initDialogView(Context mContext,String title, String content) {

		AppUploadDialog.Builder builder = new AppUploadDialog.Builder(mContext, true);
		builder.setMessage(content+"");
		builder.setVersion(title+"");
		builder.setApkSize("新版本大小：");
		builder.setOkUpload("确定", new DialogInterface.OnClickListener() {
			public void onClick(DialogInterface dialog, int which) {
				dialog.dismiss();
				//设置你的操作事项
				//new ZYDownLoadDialog(mContext, url, true).show();
			}
		});

		builder.setClose(
				new DialogInterface.OnClickListener() {
					public void onClick(DialogInterface dialog, int which) {
						dialog.dismiss();
					}
				});
		builder.create().show();
	}


	/**
     * request例子:
     * 不支持返回权限名;
     * 返回的权限结果:全部同意时值true,否则值为false
     */
    public static void testRequest(final Activity activity,
                            			final String url,
                            			final String download,
                            			final String downloadError,
                            			final int icon,
                            			final int layout,
                            			final int pb,
                            			final int tv,
                            			final int name,
                            			final String apk,
                            			AppUploadDialog.Builder builder,
                            			DialogInterface mDialog) {



        //Toast.makeText(activity, "testRequest", Toast.LENGTH_LONG).show();
        try{
            RxPermissions rxPermissions = new RxPermissions(activity);
            rxPermissions.request(permissionsGroup)
                .subscribe(new Consumer<Boolean>() {
                    @Override
                    public void accept(Boolean aBoolean) throws Exception {
                        if(aBoolean == true){
                            //Toast.makeText(activity, "allow", Toast.LENGTH_LONG).show();
                            downLoadApk(activity, url, download, downloadError, icon, layout, pb, tv, name, apk, builder);
                        }else{
                            //Toast.makeText(activity, "no_allow", Toast.LENGTH_LONG).show();
                            new AlertDialog.Builder(activity).setTitle("存储权限被禁用")//设置对话框标题
                                    .setMessage("在线更新下载需要读写存储，请到应用设置-权限管理中打开存储权限，再重新打开APP进行更新？")//设置显示的内容
                                    .setPositiveButton("确定", new DialogInterface.OnClickListener() {//添加确定按钮
                                        @Override
                                        public void onClick(DialogInterface dialog, int which) {//确定按钮的响应事件
                                            goToAppSetting(activity);
                                        }
                                    }).setNegativeButton("取消", new DialogInterface.OnClickListener() {//添加取消按钮
                                        @Override
                                        public void onClick(DialogInterface dialog, int which) {//取消按钮的响应事件
                                            dialog.dismiss();
                                        }
                            }).show();
                        }
                    }
                });
        } catch(Exception e){
        }


    }

    /**
     * 权限组
     */
    private static final String[] permissionsGroup = new String[]{
            Manifest.permission.WRITE_EXTERNAL_STORAGE,//存储卡写入权限
            Manifest.permission.READ_EXTERNAL_STORAGE,//存储卡读取权限
    };


    // 跳转到当前应用的设置界面
     private static void goToAppSetting(Activity activity) {
            Intent intent = new Intent();
            intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            Uri uri = Uri.fromParts("package", activity.getPackageName(), null);
            intent.setData(uri);
            activity.startActivity(intent);
     }



}
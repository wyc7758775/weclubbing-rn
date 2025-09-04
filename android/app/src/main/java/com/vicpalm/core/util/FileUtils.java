package com.vicpalm.core.util;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;

import android.content.SharedPreferences;
import android.content.SharedPreferences.Editor;
import android.os.Environment;

/**
 * file
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class FileUtils {

	/**
	 * 复制文件
	 * @param srcFileName
	 * @param destFileName
	 * @param overlay
	 * @return
	 */
	public static boolean copyFile(String srcFileName, String destFileName, boolean overlay) {  
        File srcFile = new File(srcFileName);  
        // 判断源文件是否存在  
        if (!srcFile.exists()) {  
            return false;  
        } else if (!srcFile.isFile()) {  
            return false;  
        }  
  
        // 判断目标文件是否存在  
        File destFile = new File(destFileName);  
        if (destFile.exists()) {  
            // 如果目标文件存在并允许覆盖  
            if (overlay) {  
                // 删除已经存在的目标文件，无论目标文件是目录还是单个文件  
                new File(destFileName).delete();  
            }  
        } else {  
            // 如果目标文件所在目录不存在，则创建目录  
            if (!destFile.getParentFile().exists()) {  
                // 目标文件所在目录不存在  
                if (!destFile.getParentFile().mkdirs()) {  
                    // 复制文件失败：创建目标文件所在目录失败  
                    return false;  
                }  
            }  
        }  
  
        // 复制文件  
        int byteread = 0; // 读取的字节数  
        InputStream in = null;  
        OutputStream out = null;  
  
        try {  
            in = new FileInputStream(srcFile);  
            out = new FileOutputStream(destFile);  
            byte[] buffer = new byte[1024];  
  
            while ((byteread = in.read(buffer)) != -1) {  
                out.write(buffer, 0, byteread);  
            }  
            return true;  
        } catch (FileNotFoundException e) {  
            return false;  
        } catch (IOException e) {  
            return false;  
        } finally {  
            try {  
                if (out != null)  
                    out.close();  
                if (in != null)  
                    in.close();
            } catch (IOException e) {  
                e.printStackTrace();  
            }
        }  
    }
	
	/**
	 * 保存
	 * @param url
	 * @param msg
	 * @return
	 */
	public static boolean save(String url, String... msg){
		return save(url, false, msg);
	}
	
	/**
	 * 保存
	 * @param url
	 * @param data
	 * @return
	 */
	public static String save(String url, byte[] data){
		File msgfile = null;
		File p = null;
		FileOutputStream fos = null;
		try{
			msgfile = new File(url);
			try{
				p = msgfile.getParentFile();
				if(p.exists() == false){
					p.mkdirs();
				}
			} catch(Exception pe){
			}
			fos = new FileOutputStream(msgfile);
			fos.write(data);
			fos.close();
			p = null;
			fos = null;
			msgfile = null;
			return url;
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		p = null;
		fos = null;
		msgfile = null;
		return null;
	}

	/**
	 * 保存
	 * @param url
	 * @param append
	 * @param msg
	 * @return
	 */
	public static boolean save(String url, boolean append, String... msg){
		boolean result = false;
		File msgfile = null;
		File p = null;
		FileOutputStream fos = null;
		try{
			msgfile = new File(url);
			try{
				p = msgfile.getParentFile();
				if(p.exists() == false){
					p.mkdirs();
				}
			} catch(Exception pe){
			}
			fos = new FileOutputStream(msgfile, append);
			for(String m : msg){
				if(m != null){
					fos.write(m.getBytes());
				}
			}
			fos.close();
			result = true;
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		p = null;
		fos = null;
		msgfile = null;
		return result;
	}
	
	/**
	 * 加载
	 * @param url
	 * @return
	 */
	public static String load(String url){
		File file = new File(url);
		if(!file.exists()){
			file = null;
			return null;
		}
		String content = "";
        BufferedReader reader = null;
        String line = null;
        try {
        	reader = new BufferedReader(new InputStreamReader(new FileInputStream(file), "UTF-8")); 
        	while(true){
        		line = reader.readLine();
        		if(line != null){
        			content += line;
        		} else {
        			break;
        		}
        	}
            reader.close();
        } catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		} finally {
            if (reader != null) {
                try {
                    reader.close();
                } catch(OutOfMemoryError oer){
        		} catch(IllegalStateException ier){
        		} catch(RuntimeException rer){
        		} catch (Exception er) {
        		}
            }
        }
        file = null;
        reader = null;
        line = null;
        return content;
	}
	
	/**
	 * 建目录
	 * @param root
	 * @param dir
	 * @return
	 */
	private static String mkdir(String root, String dir){
		String des = null;
		try{
			String d = root;
			String dirs[] = dir.split("/");
			for (String p : dirs){
				if(p != null && p.length() > 0){
					d += "/" + p;
					d = d.replace("//", "/");
					try{
						new File(d).mkdir();
					} catch (Exception ce) {
					}
				}
			}
			des = root +"/" + dir;
			des = des.replace("//", "/");
			if(!new File(des).exists()){
				des = null;
			}
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		return des;
	}
	
	/**
	 * 建目录
	 * @param url
	 */
	public static void mkdir(String url){
		File p = null;
		try{
			p = new File(url);
			if(url.contains("/")){
				url = url.substring(0, url.lastIndexOf("/"));
				p = new File(url);
			}
			try{
				if(p.exists() == false){
					p.mkdirs();
				}
			} catch(Exception pe){
			}
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		p = null;
	}
	
	/**
	 * 建存储目录
	 * @param d
	 * @return
	 */
	public static String createStorageDirectory(String d){
		String path = mkdir(Environment.getExternalStorageDirectory().getAbsolutePath(), d);
		if (path != null)return path;
		path = mkdir(Environment.getExternalStorageDirectory().getPath(), d);
		if (path != null)return path;
		path = mkdir(Environment.getDataDirectory().getAbsolutePath(), d);
		if (path != null)return path;
		path = mkdir(Environment.getRootDirectory().getAbsolutePath(), d);
		if (path != null)return path;
		path = mkdir("/mnt/shell/emulated", d);
		if (path != null)return path;
		path = mkdir("/storage/external_storage", d);
		if (path != null)return path;
		for(File f : File.listRoots()){
			path = mkdir(f.getAbsolutePath(), d);
			if (path != null)return path;
		}
		path = mkdir(Environment.getDownloadCacheDirectory().getAbsolutePath(), d);
		if (path != null)return path;
		path = mkdir("/", d);
		if (path != null)return path;
		return null; 
	}

	private static String createStorageDirectory(String d, int index){
		if(index > 0){
			return d + index;
		}
		return d;
	}
	
	/**
	 * 建存储目录
	 * @param d
	 * @param sp
	 * @return
	 */
	public static String createStorageDirectory(String d, SharedPreferences sp){
		int index = sp.getInt("createStorageDirectoryIndex", 0);
		String path = null;
		while(true){
			String nsd = createStorageDirectory(d, index);
			path = createStorageDirectory(nsd);
			if(path != null){
				Editor editor = sp.edit();
				editor.putInt("createStorageDirectoryIndex", index);
				editor.commit();
				break;
			} else {
				index++;
				if(index >= 10){
					break;
				}
			}
		}
		return path;
	}
	
	
	/**检查需要上传的文件*/
	public static boolean delete(File f){
		boolean hasfile = false;
		try{
			if(f.exists()){
				if(f.isDirectory()){
					File[] fs = f.listFiles();
					for(int index = fs.length - 1; index >=0; index--){
						hasfile = hasfile | delete(fs[index]);
					}
					if(!hasfile){
						try{
							f.delete();
						}catch(Exception de){
						}
					}
					fs = null;
				} else {
					hasfile = !f.delete();
				}
			}
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
    	}catch(RuntimeException re){
    	}catch(Exception e){
		}
		return hasfile;
	}
}
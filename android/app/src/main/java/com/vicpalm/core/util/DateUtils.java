package com.vicpalm.core.util;

import java.text.ParsePosition;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;

import android.annotation.SuppressLint;

/**
 * date
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
@SuppressLint("SimpleDateFormat")
public class DateUtils {
	
	public static Calendar calendar = Calendar.getInstance();
	
	public static SimpleDateFormat sdftitle = new SimpleDateFormat("yyyy-MM-dd _ HH:mm:ss");
	
	public static SimpleDateFormat sdfsecond = new SimpleDateFormat("yyyy/MM/dd/HH/mm/ss");
	
	public static final SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
	
	public static final SimpleDateFormat sdfd = new SimpleDateFormat("yyyy/MM/dd");
	
	public static final SimpleDateFormat sdfh = new SimpleDateFormat("yyyy/MM/dd/HH");
	
	public static final SimpleDateFormat sdfm = new SimpleDateFormat("yyyy/MM");
	
	public static final SimpleDateFormat sdfy = new SimpleDateFormat("yyyy");

	public static SimpleDateFormat getSimpleDateFormat() {
		return getSimpleDateFormat(null);
	}

	public static SimpleDateFormat getSimpleDateFormat(String format) {
		SimpleDateFormat sdf;
		if (format == null)
			sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
		else {
			sdf = new SimpleDateFormat(format);
		}
		return sdf;
	}

	public static Date formatStr2Date(String dateStr) {
		return formatStr2Date(dateStr, null);
	}

	public static Date formatStr2Date(String dateStr, String format) {
		if (dateStr == null) {
			return null;
		}
		if ((format == null) || (format.equals(""))) {
			format = "yyyy-MM-dd HH:mm:ss";
		}
		SimpleDateFormat sdf = getSimpleDateFormat(format);
		return sdf.parse(dateStr, new ParsePosition(0));
	}
}
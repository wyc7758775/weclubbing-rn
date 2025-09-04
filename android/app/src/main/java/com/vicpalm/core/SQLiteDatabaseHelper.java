package com.vicpalm.core;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;


/**
 * SQLiteDatabaseHelper
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class SQLiteDatabaseHelper extends SQLiteOpenHelper {
	
	/**
	 * 初始化建表
	 */
	private String[] createSqls;
	
	/**
	 * 
	 * @param context
	 * @param db
	 */
	public SQLiteDatabaseHelper(Context context, String db) {
		this(context, db, null);
	}
	
	/**
	 * 	
	 * @param context
	 * @param db
	 * @param createSqls
	 */
	public SQLiteDatabaseHelper(Context context, String db, String[] createSqls) {
		super(context, db, null, 1);
		this.createSqls = createSqls;
	}

	@Override
	public void onCreate(SQLiteDatabase db) {
		// TODO Auto-generated method stub
		if(createSqls != null){
			for(String sql : createSqls){
				db.execSQL(sql);
			}
		}
	}

	@Override
	public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
		// TODO Auto-generated method stub
	}

}
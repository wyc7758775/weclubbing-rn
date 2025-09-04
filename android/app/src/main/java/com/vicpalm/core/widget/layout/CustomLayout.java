package com.vicpalm.core.widget.layout;

import android.content.Context;
import android.util.AttributeSet;
import android.view.ViewGroup;

/**
 * 自定义布局（组件自已设置位置）
 *
 */
public class CustomLayout extends ViewGroup {

	/**
	 * 构造
	 * @param context
	 */
	public CustomLayout(Context context) {
		super(context);
	}

	/**
	 * 构造
	 * @param context
	 * @param attrs
	 * @param defStyle
	 */
	public CustomLayout(Context context, AttributeSet attrs, int defStyle) {
		super(context, attrs, defStyle);
	}

	/**
	 * 构造
	 * @param context
	 * @param attrs
	 */
	public CustomLayout(Context context, AttributeSet attrs) {
		super(context, attrs);
	}

	/**
	 * 布局
	 */
	@Override
	protected void onLayout(boolean arg0, int arg1, int arg2, int arg3, int arg4) {
	}
}
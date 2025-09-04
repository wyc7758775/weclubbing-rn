package com.vicpalm.core.widget.layout;

import android.content.Context;
import android.util.AttributeSet;
import android.view.View;
import android.view.ViewGroup;

/**
 * 换行布局
 */
public class LineBreakLayout extends ViewGroup {

	/**
	 * 构造
	 * @param context
	 */
	public LineBreakLayout(Context context) {
		super(context);
	}

	/**
	 * 构造
	 * @param context
	 * @param attrs
	 * @param defStyle
	 */
	public LineBreakLayout(Context context, AttributeSet attrs, int defStyle) {
		super(context, attrs, defStyle);
	}

	/**
	 * 构造
	 * @param context
	 * @param attrs
	 */
	public LineBreakLayout(Context context, AttributeSet attrs) {
		super(context, attrs);
	}

	/**
	 * 计算自身宽高，并设置子组建位置
	 */
	@Override
	protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
		int lengthX = 0;
		int measuredHeight1 = 0;
		int measuredHeight2 = 0;
		int measuredWidth = MeasureSpec.getSize(widthMeasureSpec);
		for (int index = 0; index < getChildCount(); index++) {
			final View child = getChildAt(index);
			child.measure(MeasureSpec.UNSPECIFIED, MeasureSpec.UNSPECIFIED);
			int width = child.getMeasuredWidth();
			int height = child.getMeasuredHeight();
			lengthX += width;
			if (lengthX > measuredWidth) {
				lengthX = width;
				measuredHeight1 = measuredHeight2;
				measuredHeight2 = measuredHeight1 + height;
			} else {
				measuredHeight2 = Math.max(measuredHeight2, measuredHeight1 + height);
			}
			child.setLeft(lengthX - width);
			child.setRight(lengthX);
			child.setTop(measuredHeight1);
			child.setBottom(measuredHeight1 + height);
//			child.setPadding(lengthX - width, lengthX, measuredHeight1, measuredHeight1 + height);
		}
		setMeasuredDimension(measuredWidth, measuredHeight2);  
	}

	/**
	 * 布局
	 */
	@Override
	protected void onLayout(boolean arg0, int arg1, int arg2, int arg3, int arg4) {
		final int count = getChildCount();
		for (int i = 0; i < count; i++) {
			final View child = this.getChildAt(i);
			child.layout(child.getLeft(), child.getTop(), child.getRight(), child.getBottom());
		}
	}
}
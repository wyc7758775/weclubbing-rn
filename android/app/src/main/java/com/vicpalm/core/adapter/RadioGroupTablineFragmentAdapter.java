package com.vicpalm.core.adapter;

import java.util.List;

import android.support.v4.app.Fragment;
import android.support.v4.app.FragmentManager;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.LinearLayout.LayoutParams;
import android.widget.RadioGroup;

/**
 * 
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class RadioGroupTablineFragmentAdapter extends RadioGroupFragmentAdapter {

	public int width;
	/**
	 * 指导线
	 */
    private ImageView tab_line;
    
    public RadioGroupTablineFragmentAdapter(FragmentManager fragmentManager, List<Fragment> fragments, int fragmentContentId, RadioGroup radioGroup, int width, ImageView tab_line, int slide_right_in, int slide_left_out, int slide_left_in, int slide_right_out) {
    	super(fragmentManager, fragmentContentId, fragments, radioGroup, 0, slide_right_in, slide_left_out, slide_left_in, slide_right_out);
        this.width = width;
        this.tab_line = tab_line;
        updateLine();
    }

    @Override
    public void onCheckedChanged(RadioGroup radioGroup, int checkedId) {
    	super.onCheckedChanged(radioGroup, checkedId);
    	updateLine();
    }
    
    public void updateLine(){
    	try{
	    	LinearLayout.LayoutParams lp=(LayoutParams) tab_line.getLayoutParams();
	    	lp.width = width / fragments.size();
	        lp.leftMargin = (int) (getCurrentTab() * width / fragments.size());
	        tab_line.setLayoutParams(lp);
	        lp = null;
    	}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
		}catch(RuntimeException re){
    	}catch(Exception e){
		}
    }
}
package com.vicpalm.core.adapter;

import java.util.List;

import android.support.v4.app.Fragment;
import android.support.v4.app.FragmentManager;
import android.support.v4.app.FragmentTransaction;
import android.widget.RadioButton;
import android.widget.RadioGroup;

/**
 * 
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class RadioGroupFragmentAdapter implements RadioGroup.OnCheckedChangeListener{
	
    protected List<Fragment> fragments;
    protected FragmentManager fragmentManager;
    protected int fragmentContentId;
    protected int currentTab;
    protected RadioGroup radioGroup;
    protected int slide_right_in;
    protected int slide_left_out;
    protected int slide_left_in;
    protected int slide_right_out;
    
    public RadioGroupFragmentAdapter(FragmentManager fragmentManager, int fragmentContentId, List<Fragment> fragments, RadioGroup radioGroup, int currentTab, int slide_right_in, int slide_left_out, int slide_left_in, int slide_right_out) {
    	this.fragmentManager = fragmentManager;
        this.fragments = fragments;
        this.fragmentContentId = fragmentContentId;
        this.radioGroup = radioGroup;
        this.currentTab = currentTab;
        this.slide_right_in = slide_right_in;
        this.slide_left_out = slide_left_out;
        this.slide_left_in = slide_left_in;
        this.slide_right_out = slide_right_out;
        
        RadioButton button = (RadioButton) radioGroup.getChildAt(currentTab);
        button.setChecked(true);
        radioGroup.setOnCheckedChangeListener(this);
        FragmentTransaction ft = fragmentManager.beginTransaction();
        ft.add(fragmentContentId, fragments.get(currentTab));
        ft.commit();
    }

    @Override
    public void onCheckedChanged(RadioGroup radioGroup, int checkedId) {
    	try{
	        for(int index = 0; index < radioGroup.getChildCount(); index++){
	        	RadioButton button = (RadioButton) radioGroup.getChildAt(index);
	            if(button.getId() == checkedId){
	            	if(onCheckedChanged(index)){
	            		if(currentTab != index){
	            			showTab(index);
	            		}
					} else {
						button = (RadioButton) radioGroup.getChildAt(currentTab);
						button.setChecked(true);
					}
	                break;
	            }
	        }
    	}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
		}catch(RuntimeException re){
    	}catch(Exception e){
		}
    }

    public boolean onCheckedChanged(int i) {
    	return true;
    }
    
    public void showTab(int i) {
    	try{
	    	Fragment current = getCurrentFragment();
	    	current.onPause();
	    	Fragment fragment = fragments.get(i);
	        FragmentTransaction ft = obtainFragmentTransaction(i);
	        ft.hide(current);
	        if(fragment.isAdded()){
	            fragment.onResume();
	        }else{
	            ft.add(fragmentContentId, fragment);
	        }
	        ft.show(fragment);
	        ft.commitAllowingStateLoss();
	        currentTab = i; // 更新目标tab为当前tab
			((RadioButton)radioGroup.getChildAt(currentTab)).setChecked(true);
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
		}catch(RuntimeException re){
    	}catch(Exception e){
		}
    }

    /**
     * 获取一个带动画的FragmentTransaction
     * @param index
     * @return
     */
    protected FragmentTransaction obtainFragmentTransaction(int index){
        FragmentTransaction ft = fragmentManager.beginTransaction();
        if(index > currentTab){
            ft.setCustomAnimations(slide_right_in, slide_left_out);
        }else{
            ft.setCustomAnimations(slide_left_in, slide_right_out);
        }
        return ft;
    }

    public int getCurrentTab() {
        return currentTab;
    }

    public Fragment getCurrentFragment(){
        return fragments.get(currentTab);
    }
}
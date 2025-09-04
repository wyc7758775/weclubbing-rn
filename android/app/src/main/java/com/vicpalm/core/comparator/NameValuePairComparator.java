package com.vicpalm.core.comparator;

import java.util.Comparator;

import org.apache.http.NameValuePair;

/**
 * 名字比较器
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class NameValuePairComparator implements Comparator<NameValuePair>{

	public int compare(NameValuePair o1, NameValuePair o2) {
		// TODO Auto-generated method stub
		int v = o1.getName().compareTo(o2.getName());
		if(v == 0){
			String v1 = o1.getValue();
			String v2 = o2.getValue();
			if(v1 == null){
				v1 = "";
			}
			if(v2 == null){
				v2 = "";
			}
			v = v1.compareTo(v2);
			v1 = null;
			v2 = null;
		}
		return v;
	}
}
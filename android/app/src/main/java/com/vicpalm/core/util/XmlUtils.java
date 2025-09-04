package com.vicpalm.core.util;

import java.io.File;
import java.io.FileInputStream;
import java.util.HashMap;

import javax.xml.parsers.SAXParser;
import javax.xml.parsers.SAXParserFactory;

import org.xml.sax.Attributes;
import org.xml.sax.SAXException;
import org.xml.sax.helpers.DefaultHandler;

/**
 * xml
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class XmlUtils {
	
	/**
	 * 
	 * @param url
	 * @param map
	 * @throws Exception
	 */
	public static void parse(String url, HashMap<String, String> map) throws Exception {
		try{
			File file = new File(url);
			if(file.exists()){
				SAXParserFactory factory = SAXParserFactory.newInstance();
				SAXParser parser = factory.newSAXParser();					//从factory获取SAXParser实例
				XmlHandler handler = new XmlHandler(map);						//实例化自定义Handler
				parser.parse(new FileInputStream(file), handler);
			}
		}catch(Exception e){
		}
	}

	private static class XmlHandler extends DefaultHandler {

		private HashMap<String, String> map;
		
		private StringBuilder builder;
		
		public XmlHandler(HashMap<String, String> map){
			this.map = map;
		}
		
		@Override
		public void startDocument() throws SAXException {
			super.startDocument();
			builder = new StringBuilder();
		}

		@Override
		public void startElement(String uri, String localName, String qName, Attributes attributes) throws SAXException {
			super.startElement(uri, localName, qName, attributes);
			builder.setLength(0);	//将字符长度设置为0 以便重新开始读取元素内的字符节点
		}
		
		@Override
		public void characters(char[] ch, int start, int length) throws SAXException {
			super.characters(ch, start, length);
			builder.append(ch, start, length);
		}
		
		@Override
		public void endElement(String uri, String localName, String qName) throws SAXException {
			super.endElement(uri, localName, qName);
			String value = builder.toString().trim();
			if(value.length() > 0){
				map.put(localName.trim(), value);
			}
		}
	}
}
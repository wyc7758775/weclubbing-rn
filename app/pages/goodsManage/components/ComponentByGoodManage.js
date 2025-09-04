import React from 'react'
import {
    View,
    Text
} from 'react-native'
import Display from "../../../core/Display"
import TextView from "../../../component/TextView"
import TextInput from "../../../component/textinput"
import styles from "../../../core/styles"

export function CopartnerSpeInputArr(data) {
    const { name = '合伙人', placeholderval = "佣金金额", pressOnChangeText, pressOnRef, value = '', index, status = 'batch', width = 160, editable = true } = data
    return (
        <View style={{
            width: Display.w1(width), paddingTop: Display.w1(10), paddingBottom: Display.w1(10),
            flexWrap: 'wrap', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            borderRadius: Display.w1(3),
            borderWidth: 1, borderColor: "#eeeeee"
        }} key={index + name}>
            <TextView style={{fontSize: 12, color: '#000000'}}>{ name }</TextView>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: Display.w1(10),
                width: Display.w1(110)
            }}>
                <Text style={{marginRight: Display.w1(3)}}>¥</Text>
                {
                    status === 'batch'?
                        <TextInput
                            onChangeText={(content) => pressOnChangeText(content)}
                            editable={editable}
                            style={{fontSize: 11, color: '#323232', textAlign: 'center', width: Display.w1(100)}}
                            value={value}
                            placeholder={placeholderval}
                            keyboardType="numeric"
                            underlineColor='#32323200'
                            placeholderTextColor={"#a0a0a0"}>
                        </TextInput>:
                        <TextInput
                            onChangeText={(content) => pressOnChangeText(content)}
                            editable={editable}
                            ref={(ref) => pressOnRef(ref)}
                            style={{fontSize: 11, color: '#323232', textAlign: 'center', width: Display.w1(100)}}
                            value={value}
                            placeholder={placeholderval}
                            keyboardType="numeric"
                            underlineColor='#32323200'
                            placeholderTextColor={"#a0a0a0"}>
                        </TextInput>
                }

            </View>
        </View>
    )
}
export function BatchSpeInputArr(data) {
    const { name = '合伙人', placeholder = '佣金金额', pressOnChangeText, value = '', editable = true } = data
    return(
        <View style={[styles.line, styles.middle, {height: Display.w1(45)}]}>
            <TextView style={{fontSize: 14, color: '#323232', marginLeft: Display.w1(15)}}>{ name }</TextView>
            <View style={{
                height: Display.w1(15),
                marginLeft: Display.w1(15),
                width: 1,
                marginRight: Display.w1(15),
                backgroundColor: '#eee'
            }}/>
            {
                name != '库存' ?
                    <TextView style={{fontSize: 14, color: '#323232'}}>¥</TextView>:null
            }
            <TextInput onChangeText={(content) => pressOnChangeText(content)}
                       keyboardType="numeric"
                       placeholder={placeholder} underlineColor='#32323200'
                       placeholderTextColor={"#a0a0a0"}
                       value={value}
                       editable={editable}
                       style={[{
                           flex: 1,
                           width: Display.w1(150),
                           height: Display.w1(40),
                           fontSize: 14,
                           color: '#323232',
                           marginLeft: Display.w1(3)
                       }]}
            />
        </View>
    )
}
export function Dividing() {
    return (
        <View style={{
            height: 1,
            marginLeft: Display.w1(15),
            marginRight: Display.w1(15),
            backgroundColor: 'rgba(240, 240, 240, 0.5)'
        }}/>
    )
}

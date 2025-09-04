import React from "react"
import {View} from "react-native"
import styles from "../../../core/styles"
import pageStyles from "../styles/activityAndProductNewStyles"
import TextView from "../../../component/TextView"
import TextInput from "../../../component/textinput"
import Display from "../../../core/Display"


export default class ChangeAffidavitTimerComponent extends React.PureComponent {

    render() {
        return (
            <React.Fragment>
                {this.changeAffidavitTimer()}
            </React.Fragment>
        )
    }

    changeAffidavitTimer = () => {
        const { getValue, initValue, isAbleInput } = this.props

        return (
            <React.Fragment>
                <View style={[styles.line, styles.between, pageStyles.tagBox, styles.middle]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>{'支付后自动核销期限'}</TextView>
                    <View style={[styles.line, styles.middle]}>
                        {
                            isAbleInput?
                                <TextInput
                                    editable={isAbleInput}
                                    onChangeText={(content) => {
                                        // this.setState({autoFinishTime: content})
                                        let value = content.replace(/[^\d]/g,'')
                                        getValue(value)
                                    }}
                                    keyboardType="numeric"
                                    placeholder={'核销时间'}
                                    underlineColor='#32323200'
                                    placeholderTextColor={"#a0a0a0"}
                                    value={initValue}
                                    style={{
                                        minWidth: Display.w1(90),
                                        maxWidth: Display.w1(120),
                                        height: Display.w1(40),
                                        fontSize: 14,
                                        color: '#323232',
                                        textAlign: 'center',
                                    }}
                                />
                                :
                                <TextView style={{fontSize: 14, color: '#323232', marginRight: 2}}>
                                    {initValue}
                                </TextView>
                        }
                        <TextView style={{fontSize: 14, color: '#323232'}}>
                            天
                        </TextView>
                    </View>
                </View>
            </React.Fragment>
        )
    }
}

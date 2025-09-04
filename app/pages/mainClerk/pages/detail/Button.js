import React from 'react'
import {TouchableOpacity} from 'react-native'
import Display from '../../../../core/Display'
import styles from '../../../../core/styles'
import TextView from '../../../../component/TextView'

const Button = (props) => {
    const { name, handle } = props
    return (
        <TouchableOpacity
            style={[
                {
                    backgroundColor: global_mainColor.mainColor, width: Display.w1(343), borderRadius: Display.w1(20), height: Display.w1(40), marginLeft: Display.w1(12), marginBottom: Display.w1(15), marginTop: Display.w1(15)}, styles.centerView
                ]
            }
            onPress={() => handle(name)}>
            <TextView style={{color: 'white', fontSize: 14}}>
                点击跳转 {name}
            </TextView>
        </TouchableOpacity>
    )
}

export default Button
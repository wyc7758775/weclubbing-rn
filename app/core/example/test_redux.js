import React from 'react'
import {
    TouchableOpacity,
    View
} from "react-native";
import TextView from "../../component/TextView"
import {actionList} from "../redux/action/TestListAction"
import { connect } from 'react-redux'


const reduxTestView = () => {
    const { reduxList, dispatch } = this.props
    let list = reduxList.data? reduxList.data: []
    let testList = [
        {
            name: '老虎'
        }
    ]
    return (
        <View style={{marginTop: 100}}>
            {
                list.map((item, index) => {
                    return <TextView key={index}>{item.name}</TextView>
                })
            }
            <TextView>
                测试哦
            </TextView>
            <TouchableOpacity onPress={() => dispatch(actionList(testList))}>
                <TextView>
                    测试哦按钮
                </TextView>
            </TouchableOpacity>
        </View>
    )
}

const mapStateToProps = (state) => {
    const { listReducer } = state
    return {
        reduxList: listReducer
    }
}


export default connect(mapStateToProps)(reduxTestView)

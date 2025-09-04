import React from 'react'
import {
    Platform
} from 'react-native'
import Cell from '../design/Cell'
import { ASSIST_OPTION, ASSIST_STUDY } from '../assets/contants'
import ColumnCell from '../design/ColumnCell'

const Other = ({ data }) => {
    const { navRouter, merchantData } = data

    // if (!merchantData.myAssist) return null // 需要永久的展示出来
    if (!merchantData.myHelp) return null

    function getData() {
        const { ticket = false } = merchantData.myHelp
        const defaultArray = [true, ticket]
        let tempData = ASSIST_STUDY

        const filterResult = tempData.filter((item, index, array) => {
            if (defaultArray[index]) {
                return true
            }
        })

        tempData = [ASSIST_OPTION, filterResult]
        return tempData
    }

    // const IconArray = [ASSIST_OPTION, ASSIST_STUDY]

    return (
        <ColumnCell
            titleName={'辅助功能'}
            iconArray={getData()}
            iconNavRouter={navRouter}

        />
    )
    return (
        <Cell
            itemSliceNum={5}
            titleName={'辅助功能'}
            iconArray={IconArray}
            iconNavRouter={navRouter}
        />
    )

}

export default Other

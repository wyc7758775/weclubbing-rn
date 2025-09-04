import React from 'react'

import Cell from '../design/Cell'
import {SOLUTE_WAY} from '../assets/contants'

const SoluteWay = (props) => {
    const { navRouter , merchantData} = props.data

    if (!merchantData.mySolution) return null

    function getIconArray() {
        return SOLUTE_WAY
    }

    function ContentView() {
        const IconArray = getIconArray()

        return (
            <Cell 
                titleName={'解决方案'}
                iconArray={IconArray}
                iconNavRouter={navRouter}
            />
        )
    }

    return ContentView()
}


export default SoluteWay
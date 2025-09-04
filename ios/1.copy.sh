#!/bin/sh

for dn in `ls init/node_modules`
do
	rm -rf ../node_modules/$dn
done

\cp -rf init/node_modules/* ../node_modules/

\cp -rf init/copy/* ../

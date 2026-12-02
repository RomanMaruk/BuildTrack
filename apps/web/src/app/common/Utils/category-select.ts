import { TreeNode } from "@openng/optimus-ui/api";

export function findNodeByKey<T>(
  nodes: TreeNode<T>[],
  key: string | null,
): TreeNode<T> | null {
  if (!key) return null;

  console.log('KEY!!!!!!!', key)

  for (const node of nodes) {
    if (node.key === key) return node;

    const found = node.children?.length ? findNodeByKey(node.children, key) : null;
    if (found) return found;
  }

  return null;
}

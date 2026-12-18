"""Staff action that rewrites display_order from a submitted id list."""

from django.db import transaction
from rest_framework.decorators import action
from rest_framework.response import Response


class DisplayOrderMixin:
    """PATCH {orderedIds: [3, 1, 2]} sets display_order to the list position."""

    @action(detail=False, methods=["patch"], url_path="reorder")
    def reorder(self, request):
        ordered_ids = request.data.get("orderedIds", request.data.get("ordered_ids"))
        if not isinstance(ordered_ids, list):
            return Response(
                {"orderedIds": "Expected a list of record ids."},
                status=400,
            )
        ids = []
        for item in ordered_ids:
            if isinstance(item, bool) or not (
                isinstance(item, int) or (isinstance(item, str) and item.isdigit())
            ):
                return Response(
                    {"orderedIds": "Expected a list of record ids."},
                    status=400,
                )
            ids.append(int(item))

        model = self.get_queryset().model
        with transaction.atomic():
            for index, pk in enumerate(ids):
                model.objects.filter(pk=pk).update(display_order=index)
        return Response({"detail": "Order updated."})
